import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';

const CommunityPostList = ({ id }) => {
  const [community, setCommunity] = useState(null); // Store community data
  const [posts, setPosts] = useState([]);           // Store community posts
  const [loading, setLoading] = useState(true);     // Loading state
  const navigation = useNavigation();

  // Load community data and posts when id changes
  useEffect(() => {
    const fetchCommunityAndPosts = async () => {
      try {
        // Fetch community data
        const communityRes = await axios.get(`http://172.20.10.5:6005/Community/${id}`);
        setCommunity(communityRes.data);

        // Fetch community posts with populated fields
        const postsRes = await axios.get(`http://172.20.10.5:6005/Community/${id}/posts`);
        setPosts(postsRes.data);
      } catch (error) {
        console.error('Error fetching community or posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityAndPosts();
  }, [id]);

  // Like state for each post (local only)
  const [likedPosts, setLikedPosts] = useState({});
  const toggleLike = (postId) => {
    setLikedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color="#4CC9FE"
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      />
    );
  }

  if (!community) {
    return <Text style={{ textAlign: 'center', marginTop: 20 }}>Community not found.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
     

      {/* Display Posts */}
      {posts.map((post) => (
        <View key={post._id} style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.logoWrapper}>
              {/* Community Logo */}
              <Image source={{ uri: post.idcoummunaute.profil }} style={styles.communityLogo} />
              {/* Content Creator Image */}
              <Image source={{ uri: post.idCreateur.urlImage }} style={styles.avatarOverlay} />
            </View>

            <View style={styles.headerText}>
              <View style={styles.nameLine}>
                <Text style={styles.userName}>{post.idCreateur.name}</Text>
                <Ionicons name="earth" size={14} color="#555" />
              </View>
              <Text style={styles.communityNameSmall}>{post.idcoummunaute.nom}</Text>
            </View>

            <Ionicons name="dots-horizontal" size={22} color="#444" />
          </View>

          {/* Post Content */}
          <Text style={styles.content}>{post.description}</Text>

          {/* Post Image if exists */}
          {post.img && <Image source={{ uri: post.img }} style={styles.postImage} />}

          {/* Like and Comment Buttons */}
          <View style={styles.iconRow}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => toggleLike(post._id)}
            >
              <Ionicons
                name={likedPosts[post._id] ? 'heart' : 'heart-outline'}
                size={22}
                color={likedPosts[post._id] ? '#e63946' : '#333'}
              />
              <Text style={styles.iconText}>
                {post.likes ? post.likes + (likedPosts[post._id] ? 1 : 0) : likedPosts[post._id] ? 1 : 0}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Comments', { postId: post._id })}
            >
              <Ionicons name="comment-outline" size={22} color="#333" />
              <Text style={styles.iconText}>{post.comments || 0}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export default CommunityPostList;

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f9f9f9' },
  communityHeader: { marginBottom: 16, alignItems: 'center' },
  communityName: { fontSize: 24, fontWeight: '700', color: '#222' },
  communityDescription: { color: '#666', marginTop: 4, fontSize: 16, textAlign: 'center' },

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
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  logoWrapper: { width: 38, height: 38, marginRight: 10, position: 'relative' },
  communityLogo: { width: 38, height: 38, borderRadius: 12 },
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
  headerText: { flex: 1 },
  nameLine: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  userName: { fontWeight: '700', fontSize: 14, color: '#222' },
  grayText: { color: '#666', fontSize: 13 },
  communityNameSmall: { fontSize: 13, color: '#4CC9FE', fontWeight: '500' },
  content: { fontSize: 14.5, lineHeight: 20, marginBottom: 10, color: '#444' },
  postImage: { width: '100%', height: 190, borderRadius: 10, marginBottom: 12, resizeMode: 'cover' },
  iconRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  iconButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  iconText: { fontSize: 14, color: '#333' },
});
