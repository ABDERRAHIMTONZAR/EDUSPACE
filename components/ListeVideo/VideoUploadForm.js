import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Image, Alert, ScrollView, ActivityIndicator, Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';

const categories = ['Programmation', 'IA', 'Marketing', 'Design', 'Musique', 'Trading', 'Autre'];

const CategorySelector = ({ selectedCategory, onSelectCategory }) => (
  <View style={styles.categoriesContainer}>
    {categories.map((cat) => (
      <TouchableOpacity
        key={cat}
        style={[styles.categoryButton, selectedCategory === cat && styles.categoryButtonSelected]}
        onPress={() => onSelectCategory(cat)}
      >
        <Text
          style={[styles.categoryText, selectedCategory === cat && styles.categoryTextSelected]}
        >
          {cat}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);
import * as MediaLibrary from 'expo-media-library';

const VideoUploadForm = () => {
const {user}=useUserStore();
React.useEffect(() => {
  (async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', 'Accès aux fichiers nécessaire');
    }
  })();
}, []);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('');
  const [thumbnailUri, setThumbnailUri] = useState(null);
  const [videoUri, setVideoUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  const navigation = useNavigation();

  // Sélection miniature
  const handleUploadThumbnail = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setThumbnailUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sélectionner une image');
    }
  };

  // Sélection vidéo
  const handleUploadVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      console.log('Résultat sélection vidéo:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const videoAsset = result.assets[0];
        console.log('Vidéo sélectionnée:', videoAsset);
        setVideoUri(videoAsset.uri);
      } else {
        console.log('Sélection de vidéo annulée');
      }
    } catch (error) {
      console.error('Erreur sélection vidéo:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner une vidéo');
    }
  };

  // Convertir URI en FormData pour upload
  const createFormData = (uri, type) => {
    const fileName = uri.split('/').pop();
    const file = {
      uri,
      type,
      name: fileName,
    };

    const formData = new FormData();
    formData.append('file', file);

    return formData;
  };

  // Demande URL signée à ton serveur
  const getSignedUrl = async (fileName, mimeType) => {
    try {
      console.log('Demande URL signée pour:', fileName, mimeType);
      const response = await axios.get('http://172.20.10.5:6005/upload', {
        params: { 
          name: fileName, 
          type: mimeType 
        },
      });

      if (!response.data || !response.data.url) {
        throw new Error('Réponse invalide du serveur');
      }

      console.log('URL signée reçue:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'URL signée:', error);
      throw new Error('Impossible de générer l\'URL signée. Vérifiez que le serveur est en cours d\'exécution.');
    }
  };

  // Upload fichier à S3 via URL signée
  const uploadToS3 = async (signedUrl, formData, mimeType) => {
    try {
      console.log('Début upload vers S3:', signedUrl);
      const file = formData._parts[0][1];
      const response = await fetch(file.uri);
      const blob = await response.blob();

      const uploadResponse = await fetch(signedUrl, {
        method: 'PUT',
        body: blob,
        headers: { 
          'Content-Type': mimeType
        },
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(`Échec de l'upload: ${errorText}`);
      }

      console.log('Upload S3 réussi');
    } catch (error) {
      console.error('Erreur upload S3:', error);
      throw new Error('Échec de l\'upload vers S3: ' + error.message);
    }
  };

  const handleSubmit = async () => {
    if (!title || !thumbnailUri || !videoUri || !category) {
      Alert.alert('Champs manquants', 'Veuillez remplir tous les champs requis.');
      return;
    }

    try {
      setUploading(true);

      // Thumbnail
      console.log('Début upload miniature');
      const thumbnailName = `thumbnail_${Date.now()}.jpg`;
      const thumbnailType = 'image/jpeg';
      const thumbnailFormData = createFormData(thumbnailUri, thumbnailType);
      const { url: thumbnailUrlSigned, key: thumbnailKey } = await getSignedUrl(thumbnailName, thumbnailType);
      await uploadToS3(thumbnailUrlSigned, thumbnailFormData, thumbnailType);
      const thumbnailUrlFinal = `https://eduspacepfe.s3.eu-west-3.amazonaws.com/${thumbnailKey}`; 

      // Vidéo
      console.log('Début upload vidéo');
      const videoName = `video_${Date.now()}.mp4`;
      const videoType = 'video/mp4';
      const videoFormData = createFormData(videoUri, videoType);
      const { url: videoUrlSigned, key: videoKey } = await getSignedUrl(videoName, videoType);
      await uploadToS3(videoUrlSigned, videoFormData, videoType);
      const videoUrlFinal = `https://eduspacepfe.s3.eu-west-3.amazonaws.com/${videoKey}`;

      // Envoi des données au backend
      console.log('Envoi des données au backend');
      const payload = {
  titre: title,
  description,
  idCreateur: user.id,
  categorie: category,
  motsCles: keywords,
  thumbnailPath: thumbnailUrlFinal, // 🔁 au lieu de thumbnailUrl
  videoPath: videoUrlFinal,         // 🔁 au lieu de videoUrl
};
       await axios.post('http://172.20.10.5:6005/uploadV', 
  payload
);

      Alert.alert(
        'Succès',
        'Vidéo téléchargée avec succès !',
        [
          {
            text: 'OK',
            onPress: () => {
              // Réinitialiser le formulaire
              setTitle('');
              setDescription('');
              setKeywords('');
              setCategory('');
              setThumbnailUri(null);
              setVideoUri(null);
              // Revenir au formulaire
              navigation.goBack();
            }
          }
        ]
      );
    } catch (error) {
      console.error('Erreur upload:', error);
      Alert.alert(
        'Erreur', 
        error.message || 'Une erreur est survenue lors du téléchargement. Vérifiez que le serveur est en cours d\'exécution.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="#065fd4" />
      </TouchableOpacity>

      <Text style={styles.label}>* Miniature</Text>
      <TouchableOpacity 
        style={[styles.uploadButton, uploading && styles.disabledButton]} 
        onPress={handleUploadThumbnail}
        disabled={uploading}
      >
        <Text>Choisir une image</Text>
      </TouchableOpacity>
      {thumbnailUri && <Image source={{ uri: thumbnailUri }} style={styles.previewImage} />}

      <Text style={styles.label}>* Titre</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Titre de la vidéo"
        editable={!uploading}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multilineInput]}
        multiline
        value={description}
        onChangeText={setDescription}
        placeholder="Description"
        editable={!uploading}
      />

      <Text style={styles.label}>* Vidéo</Text>
      <TouchableOpacity 
        style={[styles.uploadButton, uploading && styles.disabledButton]} 
        onPress={handleUploadVideo}
        disabled={uploading}
      >
        <Text>Choisir une vidéo</Text>
      </TouchableOpacity>
      {videoUri && (
  <Text style={styles.urlText}>
    {videoUri.split('/').pop()}
  </Text>
)}
      <Text style={styles.label}>* Catégorie</Text>
      <CategorySelector 
        selectedCategory={category} 
        onSelectCategory={setCategory} 
      />

      <Text style={styles.label}>Mots-clés</Text>
      <TextInput
        style={styles.input}
        value={keywords}
        onChangeText={setKeywords}
        placeholder="Ex: React, Mobile, Tutoriel"
        editable={!uploading}
      />

      <TouchableOpacity
        style={[styles.submitButton, uploading && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Uploader la vidéo</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flex: 1 },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: {
    borderWidth: 1, 
    borderColor: '#ccc', 
    padding: 10, 
    borderRadius: 5, 
    marginTop: 5,
    backgroundColor: '#fff',
  },
  multilineInput: { 
    height: 100, 
    textAlignVertical: 'top' 
  },
  uploadButton: {
    backgroundColor: '#eee', 
    padding: 15, 
    marginTop: 10,
    borderRadius: 5, 
    alignItems: 'center',
  },
  previewImage: { 
    width: '100%', 
    height: 200, 
    marginTop: 10, 
    borderRadius: 5 
  },
  urlText: { 
    fontSize: 12, 
    color: '#065fd4', 
    marginTop: 5 
  },
  submitButton: {
    marginTop: 20, 
    marginBottom: 50,
    backgroundColor: '#065fd4', 
    padding: 15, 
    borderRadius: 5, 
    alignItems: 'center',
  },
  disabledButton: { 
    backgroundColor: '#ccc' 
  },
  submitButtonText: { 
    color: '#fff', 
    fontWeight: 'bold' 
  },
  categoriesContainer: {
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    marginTop: 10,
  },
  backButton: {
    width: 40, 
    height: 40, 
    borderRadius: 20,
    borderWidth: 1, 
    borderColor: 'black',
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 10,
  },
  categoryButton: {
    paddingVertical: 8, 
    paddingHorizontal: 15,
    backgroundColor: '#e2e8f0', 
    borderRadius: 20,
    marginRight: 10, 
    marginBottom: 10,
  },
  categoryButtonSelected: { 
    backgroundColor: '#2563eb' 
  },
  categoryText: { 
    color: '#1e293b', 
    fontWeight: '600' 
  },
  categoryTextSelected: { 
    color: '#fff' 
  },
});

export default VideoUploadForm;