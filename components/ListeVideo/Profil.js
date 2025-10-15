import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useVideoStore, useUserStore } from '../../Zustand/store';
import Header from './Header';
import VideoCard from './VideoCard';
import { FontAwesome } from '@expo/vector-icons';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Profil = () => {
  const { videos, selectVideo } = useVideoStore();
  const { user } = useUserStore();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // حالة نص البحث
  const [searchQuery, setSearchQuery] = useState('');

  const creator = {
    name: user?.name || 'Nom inconnu',
    subscribers: user?.nbrfollowers || user?.followers || 0,
    avatar: user?.urlImage,
    banner: user?.urlBanner,
  };

  // الفيديوهات الخاصة بالمُنشئ (creator)
  const creatorVideos = useMemo(() => {
    // Filtrer vidéos par créateur
    let filtered = videos.filter((v) => String(v.idCreateur?._id) === String(user?.id));
    // Si y'a une recherche, filtrer aussi par titre (ignore case)
    if (searchQuery.trim() !== '') {
      filtered = filtered.filter((v) =>
        v.titre?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return filtered;
  }, [videos, user?.id, searchQuery]);

  // Header avec props pour la recherche
  const ListHeader = () => (
    <View style={{ marginTop: 25 }}>
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <Image source={{ uri: creator.banner }} style={styles.banner} />

      <View style={styles.profileHeader}>
        <View style={styles.profileSection}>
          <Image source={{ uri: creator.avatar }} style={styles.avatar} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{creator.name}</Text>
            <Text style={styles.subs}>{creator.subscribers} Followers</Text>
          </View>
          <TouchableOpacity
            style={styles.studioButton}
            onPress={() => navigation.navigate('Page1')}
          >
            <FontAwesome name="play-circle" size={24} color="black" />
            <Text style={styles.studioButtonText}>STUDIO</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <View style={styles.tabs}>
          {['video'].map((tab, i) => (
            <TouchableOpacity key={i} style={styles.tabBtn}>
              <Text style={styles.tabText}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.mainContainer}>
      <FlatList
        data={creatorVideos}
        keyExtractor={(item, index) => item._id?.toString() || index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              selectVideo(item);
              navigation.navigate('VideoScreen');
            }}
          >
            <VideoCard
              title={item.titre}
              image={item.thumbnailPath}
              Name={item.name}
              avatar={creator.avatar}
              followers={creator.subscribers}
              creatorId={item.idCreateur}
            />
          </TouchableOpacity>
        )}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aucune vidéo disponible</Text>
        }
        contentContainerStyle={styles.contentContainer}
      />

      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer profileColor="#00BFFF" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    backgroundColor:'#ffffff',
    left: 0,
    right: 0,
  },
  contentContainer: {
    paddingBottom: 80, // espace pour footer
  },
  banner: {
    width: '100%',
    height: 80,
  },
  profileHeader: {
    paddingHorizontal: 15,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -15,
    marginBottom: 10,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileInfo: {
    marginLeft: 10,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  subs: {
    fontSize: 12,
    color: 'gray',
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tabs: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  tabBtn: {
    marginHorizontal: 10,
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor: '#eee',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    padding: 20,
    color: 'gray',
  },
  studioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 'auto',
  },
  studioButtonText: {
    marginLeft: 5,
    fontWeight: '500',
  },
});

export default Profil;