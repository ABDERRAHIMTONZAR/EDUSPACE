// frontend/screens/Scanner.js
import { View, Text, Alert, StyleSheet, Button, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../Zustand/store';
const Scanner = () => {
  const user = useUserStore((state) => state.user);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const navigation = useNavigation();

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission]);

 const handleBarCodeScanned = async ({ data }) => {
  setScanned(true);
  if (!data || data.split('.').length !== 3) {
    Alert.alert("Erreur", "Code QR invalide");
    setScanned(false);
    return;
  }

  setLoading(true);

  try {
    const response = await axios.post("http://172.20.10.5:6005/auth-from-qr", { token: data });
    const { token, user } = response.data;

    await AsyncStorage.setItem("auth_token", token);

    // ✅ خزن البيانات فـ Zustand
    useUserStore.getState().setToken(token);
    useUserStore.getState().setUser(user);

    Alert.alert("Bienvenue", "Bonjour " + user.name);
    navigation.navigate("HomePage");

  } catch (error) {
    Alert.alert("Échec", "Code QR expiré ou invalide");
  } finally {
    setLoading(false);
    setTimeout(() => setScanned(false), 3000);
  }
};


  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Permission de caméra requise</Text>
        <Button title="Autoriser" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={styles.camera}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.layerTop} />
          <View style={styles.layerCenter}>
            <View style={styles.layerSide} />
            <View style={styles.focused} />
            <View style={styles.layerSide} />
          </View>
          <View style={styles.layerBottom} />
        </View>
      </CameraView>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Vérification en cours...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  camera: { flex: 1 },
  overlay: { flex: 1 },
  layerTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  layerCenter: { flexDirection: 'row', flex: 1 },
  layerSide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  focused: { flex: 5, borderColor: '#fff', borderWidth: 2 },
  layerBottom: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { marginBottom: 20 },
  loadingContainer: {
    position: 'absolute',
    top: '45%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  loadingText: { color: '#fff', marginTop: 10, fontSize: 16 },
});

export default Scanner;