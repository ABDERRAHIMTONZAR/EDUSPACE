import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useVideoStore } from '../../Zustand/store';
import { useUserStore } from '../../Zustand/store';
import VideoPlayer from './VideoPlayer';
import VideoDetails from './VideoDetails';
import ChannelInfo from './ChannelInfo';
import VideoActions from './VideoActions';
import VideoCard from './VideoCard';
import Header from './Header';

import CommentSection from './CommentSection';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function VideoScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();

  const { videos, selectVideo, fetchVideos, loading, error, selectedVideo } = useVideoStore();
  const { user } = useUserStore();

  const { videoId } = route.params || {};

  const [showComments, setShowComments] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [views, setViews] = useState(0);

  // Fetch views count from API
  const fetchViews = async (id) => {
    try {
      const res = await axios.get(`http://172.20.10.5:6005/videos/${id}/views`);
      setViews(res.data.nombreVues || 0);
    } catch (error) {
      console.error('Erreur lors de la récupération des vues :', error);
    }
  };

  useEffect(() => {
    const loadVideos = async () => {
      try {
        setIsFetching(true);
        await fetchVideos();
      } catch (err) {
        console.error('Failed to fetch videos:', err);
      } finally {
        setIsFetching(false);
      }
    };

    loadVideos();
  }, []);

  useEffect(() => {
    if (videoId && videos.length > 0) {
      const video = videos.find((v) => v._id === videoId);
      if (video) {
        selectVideo(video);
        fetchViews(videoId);
      }
    }
  }, [videoId, videos]);

  const toggleComments = () => {
    setShowComments((prev) => !prev);
  };

  const suggestedVideos = useMemo(() => {
    return videos.filter((v) => v._id !== selectedVideo?._id);
  }, [videos, selectedVideo]);

  const handleVideoSelect = (item) => {
    selectVideo(item);
    setShowComments(false);
    navigation.setParams({ videoId: item._id });
    fetchViews(item._id);
  };

  if (loading || isFetching) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00BFFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.errorText}>Error loading videos. Please try again.</Text>
      </View>
    );
  }

  if (!selectedVideo) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Please select a video first.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // المكون الذي يظهر المحتوى الثابت فوق قائمة الفيديوهات المقترحة
  const renderHeader = () => (
    <>
      <Header />
      <VideoPlayer urlVideo={selectedVideo.videoPath} videoId={selectedVideo._id} />
      <VideoDetails
        title={selectedVideo.titre}
        views={views}
        date={selectedVideo.datePublication}
        desc={selectedVideo.description}
      />
      {selectedVideo.idCreateur && (
        <ChannelInfo
          avatar={selectedVideo.idCreateur?.urlImage}
          channelName={selectedVideo.idCreateur?.name || 'Unknown Creator'}
          subscribers={selectedVideo.idCreateur?.nbrfollowers || 0}
          userId={user.id}
          creatorId={selectedVideo.idCreateur?._id}
        />
      )}
      <VideoActions videoId={selectedVideo._id} />
      
      {showComments && (
        <View style={styles.commentsContainer}>
          <CommentSection videoId={selectedVideo._id} />
        </View>
      )}
     
    </>
  );

  return (
    <View style={styles.mainContainer}>
      <FlatList
        data={suggestedVideos}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleVideoSelect(item)}>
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
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: insets.bottom + 80 }}
      />
      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer homeColor="#00BFFF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
  backButton: {
    backgroundColor: '#00BFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  commentsContainer: { marginTop: 10 },
  suggestedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
    paddingLeft: 4,
  },
  footerContainer: {
    backgroundColor: '#fff',
  },
});