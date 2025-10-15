import React, { useEffect, useState, useCallback } from 'react';
import { FlatList, View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import axios from 'axios';
import Navbar from './ComponentsReutilisable/NavBar';
import Footer from './ComponentsReutilisable/Footer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const Comment = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});

  const fetchVideos = async () => {
    try {
      setError(null);
      const token = await AsyncStorage.getItem('userToken');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const response = await axios.get('http://172.20.10.5:6005/videosuggestions', config);
      setVideos(response.data);
    } catch (error) {
      console.log('Complete Axios Error:', error);
      setError('Unable to load videos. Please try again.');
      if (error.response) {
        console.log('Response data:', error.response.data);
        console.log('Response status:', error.response.status);
        console.log('Response headers:', error.response.headers);
      } else if (error.request) {
        console.log('Request:', error.request);
      } else {
        console.log('Error message:', error.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchVideos();
  }, []);

  const toggleComments = (videoId) => {
    setExpandedComments(prev => ({
      ...prev,
      [videoId]: !prev[videoId]
    }));
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6a5acd" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchVideos}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Navbar avatarUrl={require('../../assets/fondecran.jpg')} />

      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6a5acd']}
            title="Pull to refresh"
            titleColor="#6a5acd"
          />
        }
        renderItem={({ item }) => (
          <View style={styles.videoCard}>
            <View style={styles.videoHeader}>
              <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.videoSubtitle} numberOfLines={1}>{item.subtitle}</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.commentsToggle} 
              onPress={() => toggleComments(item.id)}
            >
              <Text style={styles.commentsToggleText}>
                {expandedComments[item.id] ? 'Hide Comments' : 'Show Comments'}
              </Text>
              <Ionicons 
                name={expandedComments[item.id] ? 'chevron-up' : 'chevron-down'} 
                size={16} 
                color="#6a5acd" 
              />
            </TouchableOpacity>

            {expandedComments[item.id] && (
              <View style={styles.commentsSection}>
                {item.comments && item.comments.length > 0 ? (
                  item.comments.map((comment, index) => (
                    <View key={index} style={styles.comment}>
                      <Image
                        source={comment.image ? { uri: comment.image } : require('../../assets/a.jpg')}
                        style={styles.commentAvatar}
                      />
                      <View style={styles.commentContent}>
                        <View style={styles.commentHeader}>
                          <Text style={styles.commentUser}>{comment.user}</Text>
                          <Text style={styles.commentDate}>{comment.date}</Text>
                        </View>
                        <Text style={styles.commentText}>{comment.text}</Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <View style={styles.noComments}>
                    <Ionicons name="chatbox-outline" size={24} color="#ccc" />
                    <Text style={styles.noCommentsText}>No comments yet</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}
      />
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    marginTop:20
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  listContainer: {
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  videoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  videoHeader: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  thumbnail: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  videoInfo: {
    flex: 1,
    marginLeft: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  videoSubtitle: {
    fontSize: 13,
    color: '#777',
  },
  commentsToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  commentsToggleText: {
    color: '#6a5acd',
    fontWeight: '500',
    fontSize: 14,
  },
  commentsSection: {
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  comment: {
    flexDirection: 'row',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentUser: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#444',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
  },
  noComments: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    flexDirection: 'row',
    gap: 8,
  },
  noCommentsText: {
    color: '#999',
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    color: '#dc3545',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#6a5acd',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentDate: {
    fontSize: 12,
    color: '#888',
  },
});

export default Comment;