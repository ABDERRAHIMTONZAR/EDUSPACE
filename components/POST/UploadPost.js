import React, { useState, useEffect } from 'react';
import { View, Image, TouchableOpacity, TextInput, StyleSheet, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '@clerk/clerk-expo';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UploadPost = ({ id }) => {
  const navigation = useNavigation();
  const { user } = useUser();
  const [userImage, setUserImage] = useState(null);
  const [error, setError] = useState(null);

  const handleNavigateToNewPost = () => {
    console.log('Navigating to NewPost with id:', id);
    navigation.navigate("NewPost", { id });
  };

  useEffect(() => {
    const fetchUserImage = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) {
          console.log("Aucun token trouvé");
          return;
        }

        console.log('Fetching user image...');
        const response = await axios.get('http://172.20.10.5:6005/creator-avatar', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('User image response:', response.data);
        if (response.data && response.data.avatarUrl) {
          setUserImage(response.data.avatarUrl);
        } else {
          console.log('Pas d\'URL d\'image dans la réponse');
          setUserImage(null);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération de l'avatar :", error.message);
        if (error.response) {
          console.error('Détails de l\'erreur:', error.response.data);
        }
        setError(error.message || 'Erreur inconnue');
        setUserImage(null);
      }
    };

    fetchUserImage();
  }, []);

  return (
    <View style={styles.container}>
      {userImage ? (
        <Image 
          source={{ uri: userImage }} 
          style={styles.profileImage} 
        />
      ) : (
        <Image 
          source={require('../../assets/user.png')} 
          style={styles.profileImage} 
        />
      )}

      <TouchableOpacity 
        style={styles.textInputContainer}
        onPress={handleNavigateToNewPost}
      >
        <Text style={styles.placeholderText}>What do you think ?</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleNavigateToNewPost}>
        <Ionicons name="image-multiple-outline" size={30} color={'#4CC9FE'} />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({ 
  container: {
    top: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgb(200,200,200)', 
  },
  profileImage: {
    borderRadius: 100,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CC9FE',
    marginLeft: 10,
  },
  textInputContainer: {
    borderColor: 'rgb(200,200,200)', 
    borderRadius: 30,
    width: 220,
    padding: 12,
    borderWidth: 1,
  },
  placeholderText: {
    color: 'gray',
  },
});

// N'oublie pas d'exporter
export default UploadPost;
