import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';

export default function ChannelInfo({ avatar, channelName, subscribers, userId, creatorId }) {
  const navigation = useNavigation();
  const [isJoined, setIsJoined] = useState("Join");
  const [count, setCount] = useState(subscribers);
  const [loading, setLoading] = useState(true);
  const [processingJoin, setProcessingJoin] = useState(false);

  const fetchFollowersCount = async () => {
    if (!creatorId) return;
    try {
      const res = await axios.get(`http://172.20.10.5:6005/creator/${creatorId}/followers-count`);
      setCount(res.data.followers || 0);
    } catch (error) {
      console.error("Erreur récupération nombre abonnés :", error.response?.data || error.message);
    }
  };

  const checkSubscription = async () => {
    if (!userId || !creatorId) return;
    try {
      const res = await axios.get('http://172.20.10.5:6005/check-subscription', {
        params: { followerId: userId, followedId: creatorId }
      });
      setIsJoined(res.data.isSubscribed ? "Joined" : "Join");
    } catch (error) {
      console.error("Erreur vérification abonnement :", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchFollowersCount();
      await checkSubscription();
      setLoading(false);
    };
    loadData();
  }, [creatorId]);

  const refreshFollowersCount = async () => {
    await fetchFollowersCount();
  };

  const handleJoin = async () => {
    if (!userId || !creatorId) {
      console.warn("userId ou creatorId manquant");
      return;
    }

    setProcessingJoin(true);

    try {
      if (isJoined === "Join") {
        const res = await axios.post('http://172.20.10.5:6005/join', {
          followerId: userId,
          followedId: creatorId,
        });
        if (res.status === 200) setIsJoined("Joined");
      } else {
        const res = await axios.post('http://172.20.10.5:6005/unjoin', {
          followerId: userId,
          followedId: creatorId,
        });
        if (res.status === 200) setIsJoined("Join");
      }
      await refreshFollowersCount();
    } catch (error) {
      console.error("Erreur lors du changement d'abonnement :", error.response?.data || error.message);
    } finally {
      setProcessingJoin(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color="#00BFFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.avatarContainer}
        onPress={() => navigation.navigate('CreatorProfile', { creatorId })}
        activeOpacity={0.7}
      >
        <Image source={{ uri: avatar }} style={styles.avatar} />
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <Text style={styles.channel}>{channelName}</Text>
        <Text style={styles.subs}>{count} abonnés</Text>
      </View>

      <TouchableOpacity
        disabled={processingJoin}
        style={[
          styles.joinBtn,
          isJoined === "Joined" ? styles.joinedBtn : styles.joinBtnActive
        ]}
        onPress={handleJoin}
        activeOpacity={0.8}
      >
        {processingJoin ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.joinText}>
            {isJoined === "Join" ? "S'abonner" : "Abonné"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 15, 
    paddingHorizontal: 10,
    justifyContent: 'space-between',
  },
  avatarContainer: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
      },
      android: {
        elevation: 3,
      }
    }),
    borderRadius: 20,
  },
  avatar: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    marginRight: 10 
  },
  textContainer: { flex: 1 },
  channel: { 
    fontWeight: '700', 
    fontSize: 16,
    color: '#222',
  },
  subs: { 
    color: 'gray', 
    fontSize: 13,
    marginTop: 2,
  },
  joinBtn: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinBtnActive: {
    backgroundColor: '#00BFFF',
  },
  joinedBtn: {
    backgroundColor: '#666',
  },
  joinText: { 
    color: 'white', 
    fontWeight: '600', 
    fontSize: 14,
  },
  loaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    height: 50,
  },
});