import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import axios from 'axios';

export default function VideoPlayer({ urlVideo, videoId }) {
  const ads = [
    "https://tcnfszxzebdmpkmwszok.supabase.co/storage/v1/object/public/pup//Digital%20Marketing%20Services%20-%20Promo%20Video.mp4",
    "https://tcnfszxzebdmpkmwszok.supabase.co/storage/v1/object/public/pup//videoplayback.mp4",
  ];

  const [videoUrl, setVideoUrl] = useState(null);
  const [playerKey, setPlayerKey] = useState(0);
  const [adsPlayed, setAdsPlayed] = useState(0);
  const mainVideoStartTime = useRef(null);

  const isShowingAds = adsPlayed < 1;

  useEffect(() => {
    if (isShowingAds) {
      const randomAd = ads[Math.floor(Math.random() * ads.length)];
      setVideoUrl(randomAd);
    } else {
      setVideoUrl(urlVideo);
      mainVideoStartTime.current = Date.now();
    }
  }, [adsPlayed]);

  const sendDurationToBackend = async (durationSec) => {
    console.log("🚀 Sending watchTime:", durationSec);
    if (durationSec <= 0) return;
    try {
      const res = await axios.put(`http://172.20.10.5:6005/videos/${videoId}/watch-time`, {
        watchTime: durationSec,
      });
      console.log('✅ Duration sent successfully:', res.data);
    } catch (err) {
      console.error('❌ Error sending duration:', err);
    }
  };

  const player = useVideoPlayer(videoUrl, (player) => {
    if (!videoUrl) return;

    player.loop = false;
    player.play();

    player.onEnded = () => {
      if (isShowingAds) {
        setAdsPlayed(1);
        setPlayerKey(k => k + 1);
      } else {
        const duration = Math.floor((Date.now() - mainVideoStartTime.current) / 1000);
        sendDurationToBackend(duration);
      }
    };

    player.onPlay = () => {
      if (!isShowingAds) {
        mainVideoStartTime.current = Date.now();
      }
    };
  });

  if (!videoUrl) return null;

  return (
    <View style={styles.container}>
      <VideoView
        key={playerKey}
        player={player}
        style={{
          width: Dimensions.get('window').width * (9 / 9.5),
          height: Dimensions.get('window').width * (9 / 19.5),
          marginRight: 4,
          marginLeft: 4,
          borderRadius: 10,
        }}
        allowFullScreen
        startsPictureInPictureAutomatically
      />

      {isShowingAds && (
        <TouchableOpacity style={styles.skipButton} onPress={() => { setAdsPlayed(1); setPlayerKey(k => k + 1); }}>
          <Text style={styles.skipButtonText}>Skip Ad</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: 10,
  },
  skipButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    zIndex: 10,
  },
  skipButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});