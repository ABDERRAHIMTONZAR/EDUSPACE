import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Entypo } from '@expo/vector-icons';

export default function SuggestedVideoCard({ title, user, image, avatar }) {
  return (
    <TouchableOpacity style={styles.container}>
      <Image source={image} style={styles.thumbnail} />
      <View style={styles.infoRow}>
        <Image source={avatar} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
          <Text style={styles.user}>{user}</Text>
        </View>
        <Entypo name="dots-three-vertical" size={14} color="gray" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 15,
  },
  thumbnail: {
    width: '100%',
    height: 180,
    borderRadius: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    marginRight: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  user: {
    fontSize: 11,
    color: 'gray',
  },
});