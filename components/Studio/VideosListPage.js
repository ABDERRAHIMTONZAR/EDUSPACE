import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import Navbar from './ComponentsReutilisable/NavBar';
import Footer from './ComponentsReutilisable/Footer';
import VideoCard from './ComponentsReutilisable/VideoCard';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function VideosListPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const response = await axios.get('http://172.20.10.5:6005/videoss',{
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setVideos(response.data);
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des vidéos.");
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Navbar avatarUrl={require('../../assets/fondecran.jpg')} />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des vidéos...</Text>
        </View>
      </View>
    );
  }



  return (
    <View style={styles.container}>
      <Navbar avatarUrl={require('../../assets/fondecran.jpg')} />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.lastPublishedText}>Liste des vidéos</Text>
        {videos && videos.length > 0 ? (
          videos.map((video, index) => (
            <VideoCard
              key={index}
              thumbnail={{ uri: video.thumbnailPath }}
              title={video.titre || ''}
              subtitle={video.description || ''}
              views={video.nombreVues || 0}
              likes={video.likes || 0}
              comments={video.comments || 0}
              price={video.price || 0}
              video={video}
            />
          ))
        ) : (
          <Text style={styles.noVideosText}>Aucune vidéo disponible</Text>
        )}
      </ScrollView>
      <Footer />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 20,
    
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollViewContent: {
    paddingTop: 20,
    paddingBottom: 60, // Ajouter de l'espace pour ne pas chevaucher le footer
  },
  lastPublishedText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
  noVideosText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'gray',
    marginTop: 20,
  },
  videoCard: {
    flexDirection: 'row',
    padding: 10,
    marginBottom: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    overflow: 'hidden',
  },
  thumbnail: {
    width: 100,
    height: 100,
    resizeMode: 'cover',
  },
  videoInfo: {
    flex: 1,
    paddingLeft: 10,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  videoSubtitle: {
    fontSize: 12,
    color: 'gray',
  },
  videoStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  videoStat: {
    fontSize: 12,
    color: 'gray',
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 5,
  },
});

