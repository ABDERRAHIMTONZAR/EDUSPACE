import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Image, Alert, ScrollView, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';
import * as MediaLibrary from 'expo-media-library';

const EditCommunityForm = () => {
  const { user } = useUserStore();
  const navigation = useNavigation();

  const [bannerUri, setBannerUri] = useState(null);
  const [logoUri, setLogoUri] = useState(null);
  const [name, setName] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Accès aux fichiers nécessaire');
      }
    })();
  }, []);

  const handleUploadBanner = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 1,
      });
      if (!result.canceled && result.assets?.length > 0) {
        setBannerUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sélectionner une image');
    }
  };

  const handleUploadLogo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (!result.canceled && result.assets?.length > 0) {
        setLogoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sélectionner une image');
    }
  };

  const createFormData = (uri, type) => {
    const fileName = uri.split('/').pop();
    return {
      uri,
      type,
      name: fileName,
    };
  };

  const getSignedUrl = async (fileName, mimeType) => {
    try {
      const response = await axios.get('http://172.20.10.5:6005/upload', {
        params: { name: fileName, type: mimeType },
      });
      if (!response.data?.url) throw new Error('Réponse invalide du serveur');
      return response.data;
    } catch (error) {
      throw new Error('Impossible de générer l’URL signée');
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
      throw new Error('Erreur upload vers S3: ' + error.message);
    }
  };

  const handleSubmit = async () => {
    if (!name || !bannerUri || !logoUri) {
      Alert.alert('Champs manquants', 'Veuillez remplir tous les champs.');
      return;
    }

    try {
      setUploading(true);

      // Banner
      const bannerName = `banner_${Date.now()}.jpg`;
      const bannerType = 'image/jpeg';
      const { url: bannerSignedUrl, key: bannerKey } = await getSignedUrl(bannerName, bannerType);
      await uploadToS3(bannerSignedUrl, bannerUri, bannerType);
      const bannerFinalUrl = `https://eduspacepfe.s3.eu-west-3.amazonaws.com/${bannerKey}`;

      // Logo
      const logoName = `logo_${Date.now()}.jpg`;
      const logoType = 'image/jpeg';
      const { url: logoSignedUrl, key: logoKey } = await getSignedUrl(logoName, logoType);
      await uploadToS3(logoSignedUrl, logoUri, logoType);
      const logoFinalUrl = `https://eduspacepfe.s3.eu-west-3.amazonaws.com/${logoKey}`;

      // Envoi au backend
      const payload = {
        idCreateur: user.id,
        name,
        urlImage: logoFinalUrl,
        urlBanner: bannerFinalUrl,
        
      };

      await axios.put('http://172.20.10.5:6005/editeProfile', payload);

      Alert.alert('Succès', 'Communauté modifiée avec succès', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="#065fd4" />
      </TouchableOpacity>

      <Text style={styles.label}>Bannière</Text>
      <TouchableOpacity
        style={[styles.uploadButton, uploading && styles.disabledButton]}
        onPress={handleUploadBanner}
        disabled={uploading}
      >
        <Text>Choisir une bannière</Text>
      </TouchableOpacity>
      {bannerUri && <Image source={{ uri: bannerUri }} style={styles.previewImage} />}

      <Text style={styles.label}>Logo</Text>
      <TouchableOpacity
        style={[styles.uploadButton, uploading && styles.disabledButton]}
        onPress={handleUploadLogo}
        disabled={uploading}
      >
        <Text>Choisir un logo</Text>
      </TouchableOpacity>
      {logoUri && <Image source={{ uri: logoUri }} style={styles.previewImage} />}

      <Text style={styles.label}>* Nom</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Nom de la communauté"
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
          <Text style={styles.submitButtonText}>Enregistrer</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flex: 1 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, borderWidth: 1,
    borderColor: 'black', justifyContent: 'center', alignItems: 'center', marginBottom: 10,
  },
  label: { fontWeight: 'bold', marginTop: 10 },
  uploadButton: {
    backgroundColor: '#eee', padding: 15, marginTop: 10,
    borderRadius: 5, alignItems: 'center'
  },
  disabledButton: { backgroundColor: '#ccc' },
  previewImage: { width: '100%', height: 200, marginTop: 10, borderRadius: 5 },
  input: {
    borderWidth: 1, borderColor: '#ccc', padding: 10,
    borderRadius: 5, marginTop: 5, backgroundColor: '#fff',
  },
  submitButton: {
    marginTop: 20, marginBottom: 50,
    backgroundColor: '#065fd4', padding: 15,
    borderRadius: 5, alignItems: 'center',
  },
  submitButtonText: { color: '#fff', fontWeight: 'bold' },
});

export default EditCommunityForm;