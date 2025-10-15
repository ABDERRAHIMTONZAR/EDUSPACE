import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  ScrollView,
  KeyboardAvoidingView
} from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import TopSecondNav from './TopSecondNav';
import { useUserStore } from '../../../Zustand/store';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
const isTablet = width > 768;

const NewPost = () => {
  const navigation = useNavigation();
  const { user } = useUserStore();
  const route = useRoute();
  const { id } = route.params;

  const [uploading, setUploading] = useState(false);
  const [textput, setTextput] = useState('');
  const [imgUri, setimgUri] = useState(null);
  const [creator, setCreator] = useState({ name: '', urlImage: '' });
  const [token, setToken] = useState(null);

  useEffect(() => {
    const fetchTokenAndCreatorInfo = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('userToken');
        if (!storedToken) {
          console.log("Aucun token trouvé");
          return;
        }
        setToken(storedToken);

        const response = await axios.get('http://172.20.10.5:6005/creator-avatar', {
          headers: {
            Authorization: `Bearer ${storedToken}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.data) {
          setCreator({
            name: response.data.name || 'Utilisateur',
            urlImage: response.data.avatarUrl || null
          });
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des informations:", error);
        setCreator({
          name: 'Utilisateur',
          urlImage: null
        });
      }
    };

    fetchTokenAndCreatorInfo();
  }, []);

  const handleUploadimg = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ 
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 1,
      });
      if (!result.canceled && result.assets?.length > 0) {
        setimgUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Erreur!', "Impossible de sélectionner une image.");
    }
  };

  const getSignedUrl = async (fileName, mimeType) => {
    try {
      const response = await axios.get('http://172.20.10.5:6005/upload', {
        params: { name: fileName, type: mimeType },
      });
      if (!response.data?.url) throw new Error('Réponse invalide du serveur');
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error("Impossible de générer l'URL signée.");
    }
  };

  const uploadToS3 = async (signedUrl, uri, mimeType) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();

      const uploadResponse = await fetch(signedUrl, {
        method: 'PUT',
        body: blob,
        headers: { 'Content-Type': mimeType },
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(`Échec de l'upload: ${errorText}`);
      }
    } catch (error) {
      throw new Error("Erreur upload vers S3: " + error.message);
    }
  };

  const handleSubmit = async () => {
    if (!textput.trim() && !imgUri) {
      Alert.alert('Empty Content', "Please add text or an image before posting.");
      return;
    }

    try {
      setUploading(true);
      
      let postFinalUrl = '';
      if (imgUri) {
        const postName = `image_${Date.now()}.jpg`;
        const postType = 'image/jpeg';
        const { url: postSignedUrl, key: postKey } = await getSignedUrl(postName, postType);
        await uploadToS3(postSignedUrl, imgUri, postType);
        postFinalUrl = `https://eduspacepfe.s3.eu-west-3.amazonaws.com/${postKey}`;
      }

      const payload = {
        idCreateur: user.id,
        textput,
        urlImage: creator.urlImage,
        description: textput,
        idcoummunaute: id,
        img: postFinalUrl,
      };
      
      await axios.post('http://172.20.10.5:6005/uploadPost', payload);

      Alert.alert('Success', 'Your post has been shared!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate({
            name: 'CommunityProfile',
            params: { refresh: true },
            merge: true,
          }),
        },
      ]);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', error.message || "An error occurred");
    } finally {
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#F9FAFB' }}
    >
      <TopSecondNav title="Create Post" />

      <ScrollView 
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        <View style={styles.profileSection}>
          <Image 
            source={creator.urlImage ? { uri: creator.urlImage } : require('../../../assets/user.png')} 
            style={styles.avatar} 
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{creator.name}</Text>
            <View style={styles.privacyBadge}>
              <Ionicons name="earth" size={14} color="#6B7280" />
              <Text style={styles.privacyText}>Public</Text>
            </View>
          </View>
        </View>

        <View style={styles.postContainer}>
          <TextInput
            style={styles.postInput}
            placeholder="What's on your mind? Share with the community..."
            placeholderTextColor="#9CA3AF"
            multiline
            value={textput}
            onChangeText={setTextput}
            autoFocus
          />

          {imgUri && (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: imgUri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <Pressable
                onPress={() => setimgUri(null)}
                style={styles.removeImageButton}
                hitSlop={15}
              >
                <Ionicons
                  name='close-circle'
                  size={24}
                  color='white'
                  style={styles.removeIcon}
                />
              </Pressable>
            </View>
          )}

          <View style={styles.mediaOptions}>
            <Text style={styles.mediaLabel}>Add to your post</Text>
            <TouchableOpacity
              onPress={handleUploadimg}
              disabled={uploading}
              style={styles.mediaButton}
              hitSlop={15}
            >
              <Ionicons 
                name='image' 
                size={24} 
                color='#4CC9FE' 
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.postButton,
            uploading && styles.loadingButton,
            (!textput && !imgUri) && styles.disabledButton
          ]}
          onPress={handleSubmit}
          disabled={uploading || (!textput && !imgUri)}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Post</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  privacyText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  postContainer: {
    marginBottom: 20,
  },
  postInput: {
    fontSize: 16,
    lineHeight: 24,
    color: '#111827',
    minHeight: 100,
    textAlignVertical: 'top',
    paddingVertical: 12,
  },
  imagePreviewContainer: {
    marginVertical: 16,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3F4F6',
  },
  previewImage: {
    width: '100%',
    height: 200,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 4,
  },
  removeIcon: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  mediaOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  mediaLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  mediaButton: {
    padding: 8,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  postButton: {
    backgroundColor: '#4CC9FE',
    borderRadius: 8,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CC9FE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingButton: {
    backgroundColor: '#93C5FD',
  },
  disabledButton: {
    backgroundColor: '#E5E7EB',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NewPost;