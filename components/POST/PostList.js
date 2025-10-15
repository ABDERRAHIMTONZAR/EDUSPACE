import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import CommentSection from './CommentPost';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigation = useNavigation();
  const [expandedComments, setExpandedComments] = useState({});
  const { user } = useUserStore();
  const API_URL = 'http://172.20.10.5:6005';

const handleLike = async (postId) => {
  if (!user?.id) {
    Alert.alert('Error', 'Please login to like posts');
    return;
  }

  try {
    const response = await axios.put(`${API_URL}/posts/${postId}/like`, {
      userId: user.id
    });

    setPosts(currentPosts =>
      currentPosts.map(post =>
        post._id === postId
          ? {
              ...post,
              likes: response.data.likes,
              isLiked: response.data.isLiked
            }
          : post
      )
    );

    // if (response.data.message) {
    //   Alert.alert('Success', response.data.message);
    // }
  } catch (error) {
    console.error('Like error:', error);
    const errorMessage = error.response?.data?.message || 'Unable to like this post.';
    Alert.alert('Error', errorMessage);
  }
};

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/allPosts`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Received data is not an array');
      
      setPosts(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      setError(err.message);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const toggleComments = (postId) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CC9FE" />
        <Text style={styles.loadingText}>Loading posts...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity onPress={fetchPosts} style={styles.retryButton}>
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.noPostsText}>No posts available</Text>
        <TouchableOpacity onPress={fetchPosts} style={styles.retryButton}>
          <Text style={styles.buttonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderPost = ({ item: post }) => (
    <View style={styles.card}>
      {/* Header with user info */}
      <View style={styles.headerRow}>
        <View style={styles.logoWrapper}>
          {post.idcoummunaute?.profil && (
            <Image source={{ uri: post.idcoummunaute.profil }} style={styles.communityLogo} />
          )}
          {post.idCreateur?.urlImage && (
            <Image source={{ uri: post.idCreateur.urlImage }} style={styles.avatarOverlay} />
          )}
        </View>

        <View style={styles.headerText}>
          <View style={styles.nameLine}>
            <Text style={styles.userName}>{post.idCreateur?.name || 'Unknown'}</Text>
            <Ionicons name="earth" size={14} color="#555" />
          </View>
          {post.idcoummunaute?.nom && (
            <Text style={styles.communityNameSmall}>in {post.idcoummunaute.nom}</Text>
          )}
        </View>
      </View>

      {/* Post content */}
      {post.description && (
        <Text style={styles.content}>{post.description}</Text>
      )}

      {/* Post image */}
      {post.img && (
        <Image source={{ uri: post.img }} style={styles.postImage} />
      )}

      {/* Post date */}
      {post.createdAt && (
        <Text style={styles.postDate}>
          {new Date(post.createdAt).toLocaleDateString()}
        </Text>
      )}

      {/* Action buttons */}
      <View style={styles.iconRow}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => handleLike(post._id)}
        >
          <Ionicons
            name={post.isLiked ? 'heart' : 'heart-outline'}
            size={22}
            color={post.isLiked ? '#e63946' : '#333'}
          />
          <Text style={styles.iconText}>{post.likes || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => toggleComments(post._id)}
        >
          <Ionicons name="comment-outline" size={22} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Comments section */}
      {expandedComments[post._id] && (
        <View style={styles.commentsSection}>
          <CommentSection postId={post._id} />
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={posts}
      renderItem={renderPost}
      keyExtractor={item => item._id}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  loadingText: {
    marginTop: 12,
    color: '#4CC9FE',
    fontSize: 16,
  },
  errorText: {
    color: '#e63946',
    marginBottom: 16,
    fontSize: 16,
  },
  noPostsText: {
    color: '#555',
    fontSize: 16,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#4CC9FE',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 2,
  },
  buttonText: {
    color: 'white',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoWrapper: {
    width: 38,
    height: 38,
    marginRight: 10,
    position: 'relative',
  },
  communityLogo: {
    width: 38,
    height: 38,
    borderRadius: 12,
  },
  avatarOverlay: {
    width: 20,
    height: 20,
    borderRadius: 10,
    position: 'absolute',
    bottom: -2,
    right: -6,
    borderWidth: 1,
    borderColor: '#fff',
  },
  headerText: {
    flex: 1,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    gap: 6,
  },
  userName: {
    fontWeight: '700',
    fontSize: 14,
    color: '#222',
  },
  communityNameSmall: {
    fontSize: 13,
    color: '#4CC9FE',
    fontWeight: '500',
  },
  content: {
    fontSize: 14.5,
    lineHeight: 20,
    marginBottom: 12,
    color: '#444',
  },
  postImage: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    marginBottom: 12,
    resizeMode: 'cover',
  },
  postDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  iconRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 8,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconText: {
    fontSize: 14,
    color: '#333',
  },
  commentsSection: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
});

export default PostList;