import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, ScrollView, Image,TouchableOpacity, ActivityIndicator, Alert} from 'react-native';
import AnalyticsCard from './ComponentsReutilisable/AnalyticsCard';
import { Ionicons } from 'react-native-vector-icons';
import Navbar from './ComponentsReutilisable/NavBar';
import Footer from './ComponentsReutilisable/Footer';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const WithdrawPage = () => {
  const [videos, setVideos] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const videosRes = await axios.get('http://172.20.10.5:6005/videoss', config);
        setVideos(videosRes.data);

        const analyticsRes = await axios.get('http://172.20.10.5:6005/analyticsData', config);
        setAnalytics(analyticsRes.data);

        setError(null);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        if (error.response?.status === 404) {
          setError('Aucune vidéo trouvée pour votre compte');
        } else {
          setError('Une erreur est survenue lors du chargement des données');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleWithdraw = async () => {
    // Montant avec 4 décimales pour l'affichage
    const displayAmount = (parseFloat(analytics.totalIncome) || 0).toFixed(4);
    // Montant avec 2 décimales pour PayPal
    const amountToWithdraw = Math.max(0, parseFloat(analytics.totalIncome) || 0).toFixed(2);
    console.log('💰 Montant disponible:', displayAmount);

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post('http://172.20.10.5:6005/api/withdraw', {
        recipientEmail: 'sb-7zody43715357@personal.example.com',
        amount: 5,
        currency: 'USD'
      }, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Afficher le montant avec 4 décimales dans l'alerte
      Alert.alert(
        "Succès", 
        `Retrait réussi !\nMontant: ${displayAmount} USD`,
        [
          {
            text: "OK",
          }
        ]
      );

    } catch (error) {
      console.error('❌ Erreur PayPal:', error.response?.data || error.message);
      Alert.alert(
        "Erreur", 
        "Le montant doit être un nombre positif avec 2 décimales maximum"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6a5acd" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Navbar />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Withdraw Dashboard</Text>
          <TouchableOpacity style={styles.withdrawButton} onPress={handleWithdraw}>
            <Ionicons name="wallet" size={20} color="white" />
            <Text style={styles.withdrawButtonText}>Request Withdrawal</Text> 
          </TouchableOpacity>
        </View>

        <View style={styles.cardsRow}>
          <AnalyticsCard
            icon="cash"
            title="Total Income"
            value={analytics.totalIncome}
            color="#4CC9FE"
            style={styles.cardStyle}
          />
          <AnalyticsCard
            icon="globe"
            title="Total Ads"
            value={analytics.totalAds}
            color="#7B2CBF"
            style={styles.cardStyle}
          />
        </View>

        <View style={styles.cardsRow}>
          <AnalyticsCard
            icon="stats-chart"
            title="CPM"
            value={analytics.CPM}
            color="#FF9E00"
            style={styles.cardStyle}
          />
          <AnalyticsCard
            icon="stats-chart"
            title="RPM"
            value={analytics.RPM}
            color="#2EC4B6"
            style={styles.cardStyle}
          />
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Revenue Per Video</Text>
            {!showAll && videos.length > 3 && (
              <TouchableOpacity onPress={() => setShowAll(true)}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : videos.length === 0 ? (
            <Text style={styles.noVideosText}>Aucune vidéo disponible</Text>
          ) : (
            (showAll ? videos : videos.slice(0, 3)).map((video) => (
              <TouchableOpacity key={video._id} style={styles.videoCard}>
                <Image
                  source={video.thumbnailPath ? { uri: video.thumbnailPath } : require('../../assets/bgr.png')}
                  style={styles.videoThumbnail}
                />
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle} numberOfLines={2}>
                    {video.titre}
                  </Text>
                  <Text style={styles.videoAmount}>{video.income?.toFixed(4)} $</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#888" />
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  scrollViewContent: {
    paddingBottom: 80,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2B2D42',
    width: width * 0.4,
  },
  withdrawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CC9FE',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    elevation: 2,
  },
  withdrawButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 5,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  cardStyle: {
    width: '48%',
    borderRadius: 12,
    elevation: 3,
  },
  sectionContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2B2D42',
  },
  seeAllText: {
    color: '#4CC9FE',
    fontWeight: '500',
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EDEDED',
  },
  videoThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  videoInfo: {
    flex: 1,
    marginRight: 10,
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2B2D42',
    marginBottom: 5,
  },
  videoAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4CC9FE',
  },
  errorText: {
    color: '#FF6B6B',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
  noVideosText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
});

export default WithdrawPage;
