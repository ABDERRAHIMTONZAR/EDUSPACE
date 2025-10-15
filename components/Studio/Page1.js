import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import axios from 'axios'; // Importation de axios pour les requêtes API
import Navbar from './ComponentsReutilisable/NavBar';
import AnalyticsCard from './ComponentsReutilisable/AnalyticsCard';
import VideoCard from './ComponentsReutilisable/VideoCard';
import Footer from './ComponentsReutilisable/Footer';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Page1 = () => {
  const [analyticsData, setAnalyticsData] = useState({
    nomCreateur: '',
    totalViews: 0,
    followers: 0,
    totalIncome: 0,
    totalPoucentage: 0,
    urlImage: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken'); 
        const config = {
          headers: {
            Authorization: `Bearer ${token}`, 
          },
        };
  
        const analyticsResponse = await axios.get('http://172.20.10.5:6005/analytics', config);
        console.log('Analytics Response:', analyticsResponse.data);
        setAnalyticsData(analyticsResponse.data);
        
        const videosResponse = await axios.get('http://172.20.10.5:6005/videos3', config);
        setVideos(videosResponse.data);
      } catch (err) {
        console.log('Erreur Axios complète :', err);
        if (err.response) {
          // Le serveur a répondu avec un statut hors 2xx
          console.log('Response data:', err.response.data);
          console.log('Response status:', err.response.status);
          console.log('Response headers:', err.response.headers);
        } else if (err.request) {
          // La requête a été faite mais pas de réponse
          console.log('Request:', err.request);
        } else {
          // Erreur lors de la création de la requête
          console.log('Error message:', err.message);
        }
        setError(err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, []);
  

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Chargement des données...</Text>
      </View>
    );
  }

 

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Navbar/>
        <View style={styles.container2}>
          <View style={styles.logoContainer}>
            <Image 
              source={{uri: analyticsData.urlImage }}
              style={styles.logo} 
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.nomCreateur}>{analyticsData.nomCreateur}</Text>
          </View>
        </View>
       
        <View style={styles.analyticsContainer}>
          <AnalyticsCard
            icon="eye"
            title="Views"
            value={analyticsData.totalViews}
            color="green"
          />
          <AnalyticsCard
            icon="hourglass"
            title=" % LPV"//🔸 Pourcentage de likes par rapport aux vues
            value={`${analyticsData.totalPoucentage}%`}
            color="green"
          />
          <AnalyticsCard
            icon="people"
            title="Followers"
            value={analyticsData.followers}
            color="green"
          />
          <AnalyticsCard
            icon="cash"
            title="Totaly income"
            value={analyticsData.totalIncome}
            color="green"
          />
        </View>

        <Text style={styles.lastPublishedText}>Last published</Text>
        {videos && videos.map((video, index) => (
          <VideoCard
            key={index}
            thumbnail={{ uri: video.thumbnailPath }}
            title={video.titre}
            subtitle="Last published"
            views={video.nombreVues}
            likes={video.likes}
            price={video.price}
            video={video}
          />
        ))}
      </ScrollView>
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 60,
  },
  analyticsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    margin: 10,
  },
  container2: {
    flexDirection: 'row',
    margin: 10,
    alignItems:'center',
    gap:10,
  },
  nomCreateur: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 10,
  },
  logoContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  logo: {
    width: 50,
    height: 50,
    borderRadius: 20,
    marginLeft: 15,
  },
  lastPublishedText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 15,
    marginBottom: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 18,
  },
});

export default Page1;
