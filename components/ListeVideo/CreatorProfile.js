import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Header from '../ListeVideo/Header';
import VideoCard from '../ListeVideo/VideoCard';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import { useUserStore } from '../../Zustand/store';

export default function CreatorProfile() {
  const { params } = useRoute();
  const { creatorId } = params;
  const { user } = useUserStore();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [isJoined, setIsJoined] = useState("Join");
  const [creator, setCreator] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loadingCreator, setLoadingCreator] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Fetch creator info
  useEffect(() => {
    if (!creatorId) return;

    const fetchCreator = async () => {
      try {
        setLoadingCreator(true);
        const res = await axios.get(`http://172.20.10.5:6005/creators/${creatorId}`);
        setCreator(res.data);
        setErrorMsg(null);
      } catch (err) {
        console.error('Erreur chargement créateur:', err);
        setErrorMsg('Impossible de charger le profil du créateur.');
      } finally {
        setLoadingCreator(false);
      }
    };
    fetchCreator();
  }, [creatorId]);

  // Fetch creator videos
  useEffect(() => {
    if (!creatorId) return;

    const fetchVideos = async () => {
      try {
        setLoadingVideos(true);
        const res = await axios.get(`http://172.20.10.5:6005/creator/${creatorId}/videos`);
        setVideos(res.data);
        setErrorMsg(null);
      } catch (err) {
        console.error('Erreur chargement vidéos:', err);
        setErrorMsg('Impossible de charger les vidéos du créateur.');
      } finally {
        setLoadingVideos(false);
      }
    };

    fetchVideos();
  }, [creatorId]);

  // Check subscription status
  useEffect(() => {
    const checkSubscription = async () => {
      if (!user?.id || !creatorId) return;
      try {
        const res = await axios.get('http://172.20.10.5:6005/check-subscription', {
          params: { followerId: user.id, followedId: creatorId }
        });
        setIsJoined(res.data.isSubscribed ? "Joined" : "Join");
      } catch (error) {
        console.error("Erreur vérification abonnement :", error.response?.data || error.message);
      }
    };
    checkSubscription();
  }, [user?.id, creatorId]);

  // Handle join/unjoin button press
  const handleJoinToggle = async () => {
    if (!user?.id || !creatorId) return;

    try {
      if (isJoined === "Join") {
        await axios.post('http://172.20.10.5:6005/join', {
          followerId: user.id,
          followedId: creatorId,
        });
        setIsJoined("Joined");
      } else {
        await axios.post('http://172.20.10.5:6005/unjoin', {
          followerId: user.id,
          followedId: creatorId,
        });
        setIsJoined("Join");
      }
    } catch (error) {
      console.error("Erreur lors du changement d'abonnement :", error.response?.data || error.message);
    }
  };

  // Navigate to video screen and increment views
  const handleVideoPress = useCallback((videoId) => {
    navigation.navigate('VideoScreen', { videoId });

    axios
      .patch(`http://172.20.10.5:6005/videos/${videoId}/view`)
      .catch((error) => console.error("Erreur lors de l'incrémentation des vues", error));
  }, [navigation]);

  if (loadingCreator || loadingVideos) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00BFFF" />
      </View>
    );
  }

  if (!creator) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{errorMsg || 'Créateur non trouvé'}</Text>
        <Text style={styles.errorSubText}>ID fourni : {creatorId}</Text>
      </View>
    );
  }

  // Header component for FlatList with creator info and buttons
  const listHeader = (
    <>
      {creator.urlBanner && (
        <Image source={{ uri: creator.urlBanner }} style={styles.banner} />
      )}

      <View style={styles.topSection}>
        <View style={styles.profileSection}>
          {creator.urlImage ? (
            <Image source={{ uri: creator.urlImage }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={{ color: 'white', fontWeight: 'bold' }}>
                {creator.name?.[0] || '?'}
              </Text>
            </View>
          )}
          <View>
            <Text style={styles.name}>{creator.name}</Text>
            <Text style={styles.subs}>{creator.nbrfollowers} abonnés</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleJoinToggle}
          style={[
            styles.joinBtn,
            { backgroundColor: isJoined === "Joined" ? "gray" : "blue" }
          ]}
        >
          <Text
            style={[
              styles.joinText,
              { color: isJoined === "Joined" ? "white" : "black" }
            ]}
          >
            {isJoined === "Joined" ? "Abonné" : "S'abonner"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={styles.tabBtn}>
          <Text style={styles.tabText}>Vidéo</Text>
        </TouchableOpacity>
        {/* Ajouter d'autres onglets ici */}
      </View>

      {videos.length === 0 && (
        <View style={styles.noVideosContainer}>
          <Text style={styles.noVideosText}>Aucune vidéo disponible.</Text>
        </View>
      )}
    </>
  );

  return (
    <View style={styles.flex1}>
      <Header />

      <FlatList
        data={videos}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleVideoPress(item._id)}>
            <VideoCard
              title={item.titre || item.title}
              user={creator.name}
              image={item.thumbnailPath || item.thumbnailUrl}
              avatar={creator.urlImage}
              followers={creator.nbrfollowers}
              creatorId={creator._id}
            />
          </TouchableOpacity>
        )}
        ListHeaderComponent={listHeader}
        contentContainerStyle={{ paddingBottom: 100 }}
        // facultatif: si tu veux désactiver le scroll indicator
        // showsVerticalScrollIndicator={false}
      />

      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1, backgroundColor: 'white' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: 'red', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  errorSubText: { fontSize: 12, color: 'gray', textAlign: 'center' },
  banner: { width: '100%', height: 120, resizeMode: 'cover' },
  topSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  avatarPlaceholder: {
    backgroundColor: '#00BFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: { fontWeight: 'bold', fontSize: 16 },
  subs: { fontSize: 12, color: 'gray' },
  joinBtn: {
    backgroundColor: '#00BFFF',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
  },
  joinText: { color: 'white', fontWeight: 'bold' },
  tabs: {
    flexDirection: 'row',
    marginVertical: 10,
    paddingLeft: 10,
  },
  tabBtn: {
    marginRight: 10,
    backgroundColor: '#eee',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  tabText: { fontSize: 13 },
  noVideosContainer: { padding: 20 },
  noVideosText: { color: 'gray', textAlign: 'center' },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
  },
});