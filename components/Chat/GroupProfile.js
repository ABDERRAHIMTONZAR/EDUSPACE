import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function GroupProfile({ groupName, memberCount, onDeleteGroup }) {
  return (
    <View style={styles.card}>
      
      <View style={styles.header}>
        <Image source={{ uri: 'https://example.com/profile-image.jpg' }} style={styles.profileImage} />
        <View style={styles.textContainer}>
          <Text style={styles.groupName}>{groupName}</Text>
          <Text style={styles.memberCount}>{memberCount} members</Text>
          <Text style={styles.link}>link:</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.deleteButton} onPress={onDeleteGroup}>
        <Text style={styles.deleteButtonText}>Delete this group</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    marginVertical: 5,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    elevation: 3,  // shadow for Android
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.3,
    shadowRadius: 1.41,  // shadow for iOS
    borderWidth: 2,
    borderColor: '#1E90FF', // blue border color
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textContainer: {
    marginLeft: 10,
  },
  groupName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: 'black',
  },
  memberCount: {
    color: 'green',
    fontSize: 14,
  },
  link: {
    color: 'blue',
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#FF4C4C',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginLeft: 10,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});