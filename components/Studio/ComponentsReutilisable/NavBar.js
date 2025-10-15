import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  Text,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function NavBar() {
  const navigation = useNavigation();
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAvatar = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) {
          console.log("Aucun token trouvé");
          return;
        }

        const response = await axios.get('http://172.20.10.5:6005/creator-avatar', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.data && response.data.avatarUrl) {
          setAvatarUrl(response.data.avatarUrl);
        } else {
          console.log('Pas d\'URL d\'image dans la réponse');
          setAvatarUrl(null);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération de l'avatar :", error.message);
        if (error.response) {
          console.error('Détails de l\'erreur:', error.response.data);
        }
        setError(error.message || 'Erreur inconnue');
        setAvatarUrl(null);
      }
    };

    fetchAvatar();
  }, []);

  return (
    <View style={styles.navbar}>
      <View style={styles.logoContainer}>
        <Image 
          source={require('../../../assets/Studio.png')} 
          style={styles.logo} 
          resizeMode="contain"
        />
      </View>

      {/* Icons */}
      <View style={styles.iconsContainer}>
        <TouchableOpacity>
          <Image 
            source={avatarUrl ? { uri: avatarUrl } : require('../../../assets/user.png')} 
            style={styles.avatar} 
            onError={(e) => {
              console.error('Erreur de chargement de l’image avatar :', e.nativeEvent.error);
              setAvatarUrl(null);
            }}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Profil')} style={styles.button}>
          <Ionicons name="home" size={25} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoContainer: {
    flex: 1,
  },
  logo: {
    height: 100,
    width: 120,
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  button: {
    borderRadius: 5,
    padding: 10,
  },
});
