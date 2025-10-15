import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Text,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios'; // <- importer axios
import { useVideoStore } from '../../Zustand/store';
import Header from './Header';
import CategoryButton from './CategoryButton';
import VideoCard from './VideoCard';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';


export default function HomePage() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const {
    categories,
    videos,
    fetchVideos,
    selectedCategory,
    loading,
    selectCategory,
  } = useVideoStore();

  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      fetchVideos();
    }, [])
  );

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const matchesSearchQuery =
        video.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (video.user?.toLowerCase() || '').includes(searchQuery.toLowerCase());

      if (selectedCategory) {
        return video.categorie === selectedCategory && matchesSearchQuery;
      }
      return matchesSearchQuery;
    });
  }, [videos, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    selectCategory(null);
    setSearchQuery('');
  };

  // Fonction pour incrémenter vues puis naviguer
  const handleVideoPress = async (videoId) => {
    try {
      await axios.patch(`http://172.20.10.5:6005/videos/${videoId}/view`);
    } catch (error) {
      console.error("Erreur lors de l'incrémentation des vues", error);
    } finally {   
      navigation.navigate('VideoScreen', { videoId });
    }
  };

  return (
    <View style={styles.container}>
      <Header
        setSearchQuery={setSearchQuery}
        searchQuery={searchQuery}
        handleResetFilters={handleResetFilters}
      />

      {selectedCategory && (
        <TouchableOpacity style={styles.resetButton} onPress={handleResetFilters}>
          <Text style={styles.resetButtonText}>X</Text>
        </TouchableOpacity>
      )}

      <View style={styles.div1}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
          {categories.map((cat, index) => (
            <CategoryButton 
              key={index} 
              title={cat} 
              onPress={() => selectCategory(cat)} 
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.videoListContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#00BFFF" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={filteredVideos}
            keyExtractor={(item) => item._id?.toString() || Math.random().toString()}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => handleVideoPress(item._id)}>
                <VideoCard 
                  title={item.titre}
                  Name={item.idCreateur?.name}
                  image={item.thumbnailPath}
                  avatar={item.idCreateur?.urlImage} 
                  followers={item.idCreateur?.nbrfollowers}  
                  creatorId={item.idCreateur?._id}
                    
                />
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>

      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer homeColor="#00BFFF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
  },
  categories: {
    marginBottom: 5,
    paddingLeft: 5,
    paddingBottom: 5,
    marginTop: 10,
    position: 'relative',
    top: 10,
  },
  div1: { marginTop: 5, marginBottom: 10 },
  videoListContainer: { flex: 1 },
  resetButton: {
  position: 'relative',
  backgroundColor: '#007BFF',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 20,        // دائرة كاملة مع حجم مناسب
  width: 40,
  height: 40,
  top: 8,
  left: 20,
  padding: 0,
  // ظل بسيط
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 3,
  elevation: 4,  // لاندرويد
},

resetButtonText: {
  color: '#fff',
  fontSize: 24,
  fontWeight: 'bold',
  lineHeight: 24,
},

});