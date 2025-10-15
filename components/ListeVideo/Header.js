import React, { useState } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ProfileOptionsModal } from './ProfileOptionsModal';

export default function Header({ setSearchQuery, searchQuery }) {
  const navigation = useNavigation();
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [showProfileOptions, setShowProfileOptions] = useState(false);

  const handleSearchToggle = () => setIsSearchVisible(prev => !prev);
  const handleSearchChange = (text) => setSearchQuery(text);

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/logo.png')} style={styles.logo} />

      <View style={styles.icons}>
        <TouchableOpacity onPress={() => navigation.navigate('VideoUploadForm')}>
          <Feather name="upload-cloud" size={30} color="black" style={styles.icon} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSearchToggle}>
          <Feather name="search" size={30} color="black" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setShowProfileOptions(true)}>
          <Ionicons name="settings-outline" size={30} color="black" style={styles.icon} />
        </TouchableOpacity>
      </View>

      {isSearchVisible && (
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearchChange}
            onSubmitEditing={() => console.log(searchQuery)}
            autoFocus={true}
            returnKeyType="search"
          />
        </View>
      )}

      <ProfileOptionsModal
        visible={showProfileOptions}
        onClose={() => setShowProfileOptions(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 25 ,
    backgroundColor: '#fff',
  },
  logo: {
    width: 100,
    height: 30,
    resizeMode: 'contain',
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginLeft: 5,
  },
  icon: {
    marginHorizontal: 10,
  },
  searchContainer: {
    position: 'absolute',
    top: 50,
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    paddingHorizontal: 15,
    height: 45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5, // Android shadow
    zIndex: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  searchIcon: {
    marginRight: 12,
    color: '#888',
  },
  searchInput: {
    flex: 1,
    fontSize: 17,
    color: '#222',
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
});