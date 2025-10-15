import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {useLiveStore} from '../../../Zustand/store';
import { useNavigation } from '@react-navigation/native';
import { Linking } from 'react-native';
export default function LiveList() {
  const navigation = useNavigation();
  const { lives, loading, error, fetchLives } = useLiveStore();
  const [modalVisible, setModalVisible] = useState(false); 
  const [password, setPassword] = useState('');
  const [currentLive, setCurrentLive] = useState(null);

  useEffect(() => {
    fetchLives(); 
  }, []);
  const handlePasswordSubmit = () => {
    if (!currentLive) {
      Alert.alert("Error", "Session not found");
      setModalVisible(false);
      return;
    }

    // Debug logs
    console.log('Entered password:', password);
    console.log('Current live password:', currentLive.password);
    console.log('Password types:', {
      entered: typeof password,
      stored: typeof currentLive.password
    });

    // Trim and normalize both passwords for comparison
    const normalizedEnteredPassword = password.trim();
    const normalizedStoredPassword = String(currentLive.password).trim();

    if (normalizedEnteredPassword !== normalizedStoredPassword) {
      Alert.alert("Error", "Incorrect password");
      setPassword('');
      return;
    }

    // Redirect to live
    const roomName = generateSafeRoomName(currentLive.name, currentLive._id);
    const url = `https://meet.jit.si/${roomName}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Error", "Unable to open the link.");
    });
   
    // Reset
    setPassword('');
    setModalVisible(false);
    setCurrentLive(null);
  };
  const generateSafeRoomName = (name, fallbackId) => {
    const base = ((name || fallbackId || 'room'))
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase();
  
    const uniqueSuffix = Date.now().toString();
    return `${base}-${uniqueSuffix}`;
  };
  const handleLiveItemClick = (live) => {
    const today = new Date();
    const todayFormatted = today.toISOString().split('T')[0];
  
    // If live.date is in ISO string format, convert it the same way
    const liveDateFormatted = new Date(live.date).toISOString().split('T')[0];
  
    if (liveDateFormatted !== todayFormatted) {
      Alert.alert("Error", "This live is not scheduled for today.");
      return;
    }
  
    if (live.isPrivate) {
      setCurrentLive(live);
      setModalVisible(true);
    } else {
      const roomName = generateSafeRoomName(live.name, live._id);
      const url = `https://meet.jit.si/${roomName}`;
      Linking.openURL(url).catch(() => {
        Alert.alert("Error", "Unable to open the link.");
      });
    }
  };
  
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Erreur: {error}</Text>
        <TouchableOpacity onPress={fetchLives}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      {lives.length > 0 ? (
        lives.map((live) => (
          <TouchableOpacity 
            key={live._id} 
            onPress={() => handleLiveItemClick(live)} 
            style={styles.liveItem}
            activeOpacity={0.7}
          >
            <Text style={styles.liveName}>{live.name}</Text>
            <Text style={styles.liveDate}>
              {(() => {
                const d = new Date(live.date);
                return `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
              })()}
            </Text>      
           <View style={styles.statusContainer}>
              <Text style={styles.Text}>{live.isPrivate ? 'Privé' : 'Public'}</Text>
            </View>
          </TouchableOpacity>
        ))
      ) : (
        <Text style={styles.noLiveText}>Aucun événement live disponible</Text>
      )}

      <Modal 
        animationType="slide" 
        transparent={true} 
        visible={modalVisible} 
        onRequestClose={() => {
          setModalVisible(false);
          setPassword('');
        }}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Entrez le mot de passe</Text>
            <TextInput 
              style={styles.passwordInput} 
              value={password} 
              onChangeText={setPassword} 
              placeholder="Entrez le mot de passe" 
              secureTextEntry={true} 
            />
            <View style={styles.modalButtons}>
              <Pressable 
                style={[styles.button, styles.cancelButton]} 
                onPress={() => {
                  setModalVisible(false);
                  setPassword('');
                  setCurrentLive(null);
                }}
              >
                <Text style={styles.buttonText}>Annuler</Text>
              </Pressable>

              <Pressable 
                style={[styles.button, styles.submitButton]} 
                onPress={handlePasswordSubmit}
              >
                <Text style={styles.buttonText}>Valider</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 70,
    backgroundColor: '#f5f6fa',
  },
  liveItem: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  liveName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2d3436',
    marginBottom: 8,
  },
  liveDate: {
    fontSize: 14,
    color: '#636e72',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
  },
  liveStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0984e3',
    backgroundColor: '#e1f0ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  Text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00b894',
    backgroundColor: '#e1fff5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  noLiveText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#636e72',
    fontWeight: '500',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: '85%',
    padding: 24,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2d3436',
  },
  passwordInput: {
    width: '100%',
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#dfe6e9',
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f2f6',
  },
  submitButton: {
    backgroundColor: '#0984e3',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f6fa',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f6fa',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryText: {
    fontSize: 16,
    color: '#0984e3',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
