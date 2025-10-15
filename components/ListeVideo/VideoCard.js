import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function VideoCard({ title, Name, image, avatar, followers, creatorId }) {
  const navigation = useNavigation();

  return (
    <View style={styles.card}>
      <Image source={{ uri: image }} style={styles.thumbnail} />

      <View style={styles.details}>
        <TouchableOpacity onPress={() => navigation.navigate('CreatorProfile', { creatorId })}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
        </TouchableOpacity>

        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
          <Text style={styles.user}>{Name}</Text>
          <Text style={styles.followers}>{followers} abonnés</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'gray',
  },
  details: {
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 30,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  user: {
    color: '#777',
  },
  followers: {
    fontSize: 12,
    color: '#888',
  },
});