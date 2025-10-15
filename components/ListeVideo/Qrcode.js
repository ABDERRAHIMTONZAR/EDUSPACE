// frontend/screens/Qrcode.js
import { View, Text, Image, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useUserStore } from '../../Zustand/store';

const Qrcode = () => {
  const navigation = useNavigation();
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useUserStore();

  useEffect(() => {
    const fetchQRCode = async () => {
      try {
        const res = await axios.post('http://172.20.10.5:6005/generate-qr', {
          email: user?.email,
        });
        setQrCode(res.data.qrCode);
      } catch (error) {
        console.error("Erreur Axios QR:", error);
        setQrCode(null);
      } finally {
        setLoading(false);
      }
    };
    fetchQRCode();
  }, []);

  if (loading) return (
    <View style={{flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center'}}>
      <ActivityIndicator size="large" color="blue" />
    </View>
  );

  return (
    <View style={[styles.container, {flex: 1, backgroundColor: '#FFFFFF'}]}>
      <TouchableOpacity 
        style={{ position: 'absolute', top: 20, left: 20 }} 
        onPress={() => navigation.goBack()}
      >
        <Icon name="arrow-left" size={24} color="black" />
      </TouchableOpacity>
      <Text style={[styles.title, {color: 'black'}]}>Your <Text style={{color: 'green'}}>QR Code</Text> :</Text>
      {qrCode ? (
        <View style={{alignItems: 'center'}}>
          <Image source={{ uri: qrCode }} style={styles.qrImage} />
          <Text style={styles.text}>You can use this QR code to log in on a different device:</Text>
        </View>
      ) : (
        <Text>Échec du chargement du code QR</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 40 },
  title: { fontSize: 25, marginBottom: 20, textAlign: 'center', fontWeight: 'bold' },
  text: { fontSize: 18,  textAlign: 'center' ,paddingHorizontal: 20 ,paddingVertical: 10},
  qrImage: { width: 250, height: 250 },
});

export default Qrcode;