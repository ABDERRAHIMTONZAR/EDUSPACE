import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import axios from 'axios'; // ← ici
import { useUserStore } from '../../Zustand/store';
export default function CreateGroup({ setIsCreateGroupVisible }) {
  const [groupName, setGroupName] = useState('');
const{user}=useUserStore();
  const handleCreateGroup = async () => {
    try {
      const response = await axios.post('http://172.20.10.5:6005/groups', {
        name: groupName,
        adminId: user.id, // ← Remplace par l'ID réel (peut venir de AsyncStorage ou Zustand)
      });

      console.log('Groupe créé :', response.data);
      setIsCreateGroupVisible(false);
    } catch (error) {
      if (error.response) {
        console.error('Erreur serveur :', error.response.data.message);
      } else {
        console.error('Erreur réseau :', error.message);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create New Group</Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Group name"
        placeholderTextColor="#999"
        value={groupName}
        onChangeText={setGroupName}
        autoFocus={true}
      />

      <TouchableOpacity 
        onPress={handleCreateGroup} 
        style={[styles.button, !groupName && styles.buttonDisabled]}
        disabled={!groupName}
      >
        <Text style={styles.buttonText}>Create Group</Text>
      </TouchableOpacity>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 25,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: Platform.OS === 'ios' ? 15 : 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: '#555',
    flex: 1,
    marginRight: 15,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#007bff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    backgroundColor: '#a0c4ff',
    shadowOpacity: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});