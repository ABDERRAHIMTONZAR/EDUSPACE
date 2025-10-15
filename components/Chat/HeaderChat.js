import React, { useState } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, TextInput, Modal, Platform } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import CreateGroup from './CreateGroup';

export default function HeaderChat({ setSearchQuery, searchQuery }) {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isCreateGroupVisible, setIsCreateGroupVisible] = useState(false);

  const handleSearchToggle = () => {
    setIsSearchVisible(prev => !prev);
    if (isSearchVisible) {
      // clear search on close
      setSearchQuery('');
    }
  };

  const handleSearchChange = (text) => setSearchQuery(text);

  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} />

        <View style={styles.icons}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setIsCreateGroupVisible(true)}
          >
            <Ionicons name="add-circle-outline" size={28} color="#4A90E2" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleSearchToggle}
          >
            <Feather name="search" size={24} color="#4A90E2" />
          </TouchableOpacity>
        </View>
      </View>

      {isSearchVisible && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearchChange}
            autoFocus={true}
          />
          <TouchableOpacity
            style={styles.closeSearchButton}
            onPress={handleSearchToggle}
          >
            <Feather name="x" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      )}

      <Modal
        transparent={true}
        animationType="fade"
        visible={isCreateGroupVisible}
        onRequestClose={() => setIsCreateGroupVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsCreateGroupVisible(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            <CreateGroup setIsCreateGroupVisible={setIsCreateGroupVisible} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 50 : 10,
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 35,
    resizeMode: 'contain',
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  iconButton: {
    padding: 5,
  },
  searchContainer: {
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 15,
    height: 40,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#333',
  },
  closeSearchButton: {
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },
});