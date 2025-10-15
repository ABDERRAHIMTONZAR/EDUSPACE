import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Configuration de base d'axios
const api = axios.create({
  baseURL: 'http://172.20.10.5:6005',
  timeout: 10000, // 10 secondes
  headers: {
    'Content-Type': 'application/json',
  }
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  } catch (error) {
    console.error('Error in request interceptor:', error);
    return config;
  }
});

const useLiveStore = create((set) => ({
  lives: [],
  loading: false,
  error: null,
  
  // Récupérer tous les lives
  fetchLives: async () => {
    set({ loading: true, error: null });
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const response = await api.get("/lives", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      set({ lives: response.data, loading: false });
    } catch (error) {
      console.error("Erreur fetchLives:", error.message);
      set({ 
        error: error.response?.data?.message || error.message, 
        loading: false 
      });
    }
  },
  
  addLive: async (newLive) => {
    set({ loading: true, error: null });
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const response = await api.post("/addlives", {
        name: newLive.name,
        date: newLive.date,
        isPrivate: newLive.isPrivate,
        password: newLive.password || null,
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      set((state) => ({
        lives: [...state.lives, response.data],
        loading: false,
      }));
  
      return response.data;
    } catch (error) {
      console.error("Erreur addLive:", error.message);
      set({ 
        error: error.response?.data?.message || error.message, 
        loading: false 
      });
      throw error;
    }
  }
}));

const useVideoStore = create((set) => ({
  categories: [
    'Programmation',
        'Intelligence Artificielle',
        'Marketing Digital',
        'Design',
        'Trading',
        'E-commerce',
        'Éducation',
        'Divertissement',
        'Technologie',
        'Cuisine',
  ],
  videos: [],
  selectedCategory: null,
  selectedVideo: null,

  selectCategory: (category) => set({ selectedCategory: category }),
  selectVideo: (video) => set({ selectedVideo: video }),
  clearSelectedVideo: () => set({ selectedVideo: null }),

  fetchVideos: async () => {
    try {
      const response = await axios.get('http://172.20.10.5:6005/videos'); // change selon ton backend
      set({ videos: response.data });
      if (response.data.length > 0) {
        set({ selectedVideo: response.data[0] }); // Assigner le premier vidéo automatiquement
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des vidéos:', error);
    }
  },
}));

const useUserStore = create((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  setUser: (userData) => set({ user: userData }),
  setToken: (token) => set({ token }),
  clearUser: () => set({ user: null, token: null }),
}));

export { useLiveStore, useVideoStore, useUserStore };