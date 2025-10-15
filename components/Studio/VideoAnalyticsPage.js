import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  useWindowDimensions,
  Platform
} from 'react-native';
import Navbar from './ComponentsReutilisable/NavBar';  
import Footer from './ComponentsReutilisable/Footer'; 
import ImpressionsStatistics from './ComponentsReutilisable/ImpressionsStatistics';  
import TrafficSources from './ComponentsReutilisable/TrafficSources';  
import AgeGenderCountryStatistics from './ComponentsReutilisable/AgeGenderCountryStatistics'; 
import AnalyticsCard from './ComponentsReutilisable/AnalyticsCard'; 
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const VideoAnalyticsPage = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { videoId } = route.params;   
  const [analyticsData, setAnalyticsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (!videoId) {
        setError('Video ID is missing');
        setLoading(false);
        return;
      }

      try {
        const token = await AsyncStorage.getItem('userToken');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const response = await axios.get(`http://172.20.10.5:6005/analyticsVideo/${videoId}`, config);
        setAnalyticsData(response.data);
        setError(null);
      } catch (err) {
        console.log('Erreur Axios complète :', err);
        if (err.response) {
          console.log('Response data:', err.response.data);
          console.log('Response status:', err.response.status);
          console.log('Response headers:', err.response.headers);
        } else if (err.request) {
          console.log('Request:', err.request);
        } else {
          console.log('Error message:', err.message);
        }
        setError(err.message || 'Failed to fetch analytics data');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [videoId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Navbar avatarUrl={require('../../assets/fondecran.jpg')} />
        <Icon 
          style={styles.backButton}
          name="arrow-left" 
          size={Math.min(width * 0.06, 24)} 
          color="black" 
          onPress={() => navigation.navigate('Page1')} 
        />
        <Text style={[styles.text, { fontSize: Math.min(width * 0.05, 20) }]}>
          Top Programming Languages to Learn in 2024 (For High-paying Jobs)
        </Text>
        <View style={styles.hr} />
       
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontSize: Math.min(width * 0.045, 18) }]}>
            Video Analytics
          </Text>
          <View style={styles.analyticsContainer}>
            <AnalyticsCard
              icon="eye"
              title="Views"
              value={analyticsData.totalViews}
              color="green"
            />
            <AnalyticsCard
              icon="hourglass"
              title="% LPV"
              value={analyticsData.engagement}
              color="green"
            />
            <AnalyticsCard
              icon="apps"
              title="Categorie"
              value={analyticsData.category}
              color="green"
            />
            <AnalyticsCard
              icon="cash"
              title="Monthly income"
              value={analyticsData.totalIncome}
              color="green"
            />
          </View>
        </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollViewContent: {
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingBottom: 80,
  },
  section: {
    margin: 10,
  },
  text: {
    color: 'gray',
    textAlign: 'center',
    fontWeight: 'bold',
    marginHorizontal: 10,
    marginTop: 10,
  },
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
    width: '90%',
    marginHorizontal: '5%',
    marginTop: 20,
  },
  analyticsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    margin: 10,
    gap: 10,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  backButton: {
    marginBottom: 20,
    width: 30,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 10,
    paddingTop: 10,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default VideoAnalyticsPage;
