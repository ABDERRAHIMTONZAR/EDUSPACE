import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

const CartGroupe = ({ groupName, memberCount, adminImage}) => {
  return (
    <View style={styles.card}>
      <Image
        source={adminImage ? { uri: adminImage } : require('../../assets/logo.png')}
        style={styles.profileImage}
      />
      <View style={styles.textContainer}>
        <Text style={styles.groupName}>{groupName}</Text>
        <Text style={styles.memberCount}>{memberCount} members</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 10,
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.3,
    shadowRadius: 1.41,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textContainer: {
    flex: 1,
  },
  groupName: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 2,
  },
  adminName: {
    fontSize: 12,
    color: '#444',
    marginBottom: 2,
  },
  lastMessage: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  memberCount: {
    fontSize: 12,
    color: 'green',
  },
  notificationBadge: {
    backgroundColor: '#1E90FF',
    borderRadius: 12,
    paddingVertical: 5,
    paddingHorizontal: 8,
    marginLeft: 10,
  },
  notificationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default CartGroupe;