import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';

const BASE_URL = 'http://172.20.10.5:6005';

export default function GroupDetails({
  groupName,
  memberCount,
  profileImage,
  isAdmin,
  groupId,
  onGroupDeleted,
  onLeftGroup,
}) {
  const { user } = useUserStore();

  const deleteGroup = async () => {
    try {
      await axios.delete(`${BASE_URL}/group/${groupId}`);
      Alert.alert('Succès', 'Le groupe a été supprimé.');
      if (onGroupDeleted) onGroupDeleted();
    } catch (error) {
      console.error('Erreur suppression groupe:', error.message);
      Alert.alert('Erreur', "Impossible de supprimer le groupe.");
    }
  };

  const leaveGroup = async () => {
    try {
    
      await axios.post(`${BASE_URL}/group/${groupId}/leave`, {
        userId: user.id,
      });
      Alert.alert('Succès', 'Vous avez quitté le groupe.');
      if (onLeftGroup) onLeftGroup();
    } catch (error) {
      console.error('Erreur quitter groupe:', error.message);
      Alert.alert('Erreur', "Impossible de quitter le groupe.");
    }
  };

  const handleDeleteGroup = () => {
      console.log('user',user)
    Alert.alert(
      'Confirmer suppression',
      `Voulez-vous vraiment supprimer le groupe "${groupName}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: deleteGroup,
        },
      ]
    );
  };

 
  return (
    <View style={styles.container}>
      <Image
        source={profileImage ? { uri: profileImage } : require('../../assets/logo.png')}
        style={styles.profileImage}
      />
      <View style={styles.info}>
        <Text style={styles.groupName}>{groupName}</Text>
        <Text style={styles.memberCount}>{memberCount} membres</Text>
      </View>

      {isAdmin ? (
        <TouchableOpacity style={styles.adminBtn} onPress={deleteGroup}>
          <Text style={styles.adminBtnText}>Supprimer le groupe</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.leaveBtn} onPress={leaveGroup}>
  <Text style={styles.leaveBtnText}>Quitter le groupe</Text>
     </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    borderRadius: 10,
    margin: 5,
    marginTop:20,
    elevation: 3,
    shadowOffset: { width: 0, height: 2.5 },
    shadowOpacity: 0.5,
    shadowRadius: 1.41,
    ...Platform.select({
      ios: { shadowColor: '#000' },
      android: { shadowColor: '#ccc' },
    }),
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#ddd',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F3A93',
  },
  memberCount: {
    fontSize: 12,
    color: 'green',
  },
  adminBtn: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  adminBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  leaveBtn: {
    backgroundColor: '#ccc',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  leaveBtnText: {
    color: '#333',
    fontWeight: '600',
  },
});