import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from "@clerk/clerk-expo";

export const ProfileOptionsModal = ({ visible, onClose }) => {
  const navigation = useNavigation();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      console.log("log out ");

    
      navigation.navigate("Login");

     
      onClose();

    } catch (err) {
      console.error("error", err);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <TouchableOpacity 
            style={styles.option}
            onPress={() => {
              navigation.navigate('EditCommunityForm');
              onClose();
            }}>
            <Text style={styles.optionText}>
              Edit profile
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.option}
            onPress={() => {
              navigation.navigate('EditPassword');
              onClose();
            }}>
            <Text style={styles.optionText}>
              Edit password
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.option}
            onPress={() => {
              navigation.navigate('QrCode');
              onClose();
            }}>
            <Text style={styles.optionText}>
              QR code
            </Text>
          </TouchableOpacity>

          
          <TouchableOpacity 
            style={styles.option}
            onPress={handleLogout}>
            <Text style={styles.optionText}>
            Log out
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>
              Close
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ 
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', 
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  option: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  optionText: {
    fontSize: 16,
  },
  closeButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#2196F3',
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
  },
});