import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const VideoCard = ({ thumbnail, title, subtitle, views, likes, video }) => {
  const navigation = useNavigation();
  
  const handlePress = () => {
    if (!video || !video._id) {
      console.error('Video or video ID is missing:', video);
      return;
    }
    navigation.navigate("VideoAnalyticsPage", { videoId: video._id });
  };
  
  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Image source={thumbnail} style={styles.thumbnail} />
      <View style={styles.info}>
        <Text style={styles.title}>{title || ''}</Text>
        <Text style={styles.subtitle}>{subtitle || ''}</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>{String(views || 0)} views</Text>
          <Text style={styles.stat}>{String(likes || 0)} likes</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  info: {
    flex: 1,
    paddingLeft: 10,
    flexShrink: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 12,
    color: 'gray',
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
    flexWrap: 'wrap',
  },
  stat: {
    fontSize: 12,
    color: 'gray',
    flexShrink: 1,
  },
  price: {
    marginTop: 5,
    fontSize: 14,
    color: 'green',
    fontWeight: 'bold',
  },
});

export default VideoCard;
