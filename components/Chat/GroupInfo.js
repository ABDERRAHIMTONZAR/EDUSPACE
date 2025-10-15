import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function GroupInfo({ groupName, memberCount, onExitGroup }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.imageContainer}>
            <Image 
              source={require('../assets/logo.png')} 
              style={styles.profileImage} 
              resizeMode="contain"
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.groupName} numberOfLines={1}>{groupName}</Text>
            <View style={styles.memberInfo}>
              <MaterialIcons name="people" size={16} color="#6B7280" />
              <Text style={styles.memberCount}>{memberCount} members</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.exitButton} 
          onPress={onExitGroup}
          activeOpacity={0.7}
        >
          <Text style={styles.exitButtonText}>Exit Group</Text>
          <MaterialIcons name="exit-to-app" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  imageContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  profileImage: {
    width: 32,
    height: 32,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  groupName: {
    fontWeight: '600',
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberCount: {
    color: '#6B7280',
    fontSize: 14,
    marginLeft: 4,
  },
  exitButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  exitButtonText: {
    color: '#fff',
    fontWeight: '500',
    marginRight: 6,
  },
});