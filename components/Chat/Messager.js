import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  Alert,
  Image,
} from 'react-native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import GroupDetails from '../Chat/GroupDetails';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const BASE_URL = 'http://172.20.10.5:6005';

const THEME = {
  background: '#FFFFFF',
  messageBackgroundLeft: '#f0f0f5',
  messageBackgroundRight: '#4e8cff',
  textLeft: '#333',
  textRight: '#fff',
  inputBackground: '#fff',
  border: '#ccc',
  accent: '#4e8cff',
};

export default function Messager({ route, navigation }) {
  const { groupId, name, member, image } = route.params;
  const { user } = useUserStore();
  const CURRENT_USER_ID = user?.id;
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const flatListRef = useRef();
  const sendAnim = useRef(new Animated.Value(1)).current;

  const checkMembership = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/${groupId}/has-joined/${CURRENT_USER_ID}`);
      setHasJoined(res.data.hasJoined);
    } catch (error) {
      setHasJoined(false);
    }
  };

  const checkIsAdmin = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/group/${groupId}/is-admin/${CURRENT_USER_ID}`);
      setIsAdmin(res.data.isAdmin);
    } catch (error) {
      setIsAdmin(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/messages/${groupId}`);
      setMessages(res.data);
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de récupérer les messages.');
    }
  };

  useEffect(() => {
    checkMembership();
    checkIsAdmin();
    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [groupId]);

  const sendMessage = async () => {
    if (!inputText.trim() || !CURRENT_USER_ID) return;

    try {
      const res = await axios.post(`${BASE_URL}/messages`, {
        groupId,
        text: inputText.trim(),
        senderId: CURRENT_USER_ID,
      });
      setMessages((prev) => [...prev, res.data]);
      setInputText('');
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      Alert.alert('Erreur', "Impossible d'envoyer le message.");
    }
  };

  const onPressSend = () => {
    Animated.sequence([
      Animated.timing(sendAnim, { toValue: 0.8, duration: 100, useNativeDriver: true }),
      Animated.spring(sendAnim, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start(sendMessage);
  };

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const getAvatar = (item) => {
    if (item.senderId?.urlImage) return item.senderId.urlImage;
    return 'https://tcnfszxzebdmpkmwszok.supabase.co/storage/v1/object/public/profile//profil.jpg';
  };

  const renderMessage = ({ item }) => {
    const isMe = item.senderId?._id === CURRENT_USER_ID || item.senderId === CURRENT_USER_ID;

    return (
      <View style={[styles.messageRow, isMe ? styles.alignRight : styles.alignLeft]}>
        {!isMe && <Image source={{ uri: getAvatar(item) }} style={styles.avatarImage} />}
        <View style={[styles.bubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
          <Text style={[styles.textMessage, isMe ? styles.textRight : styles.textLeft]}>
            {item.text}
          </Text>
          <Text style={[styles.timestamp, isMe ? styles.textRight : styles.textLeft]}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        {isMe && <Image source={{ uri: getAvatar(item) }} style={styles.avatarImage} />}
      </View>
    );
  };

  const handleJoinGroup = async () => {
    try {
      await axios.post(`${BASE_URL}/group/${groupId}/join`, { userId: CURRENT_USER_ID });
      setHasJoined(true);
      fetchMessages();
    } catch (err) {
      Alert.alert('Erreur', "Impossible de rejoindre le groupe.");
    }
  };

  const handleLeaveGroup = async () => {
    try {
      await axios.post(`${BASE_URL}/group/${groupId}/leave`, { userId: CURRENT_USER_ID });
      Alert.alert('Info', 'Vous avez quitté le groupe.');
      setHasJoined(false);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Erreur', "Impossible de quitter le groupe.");
    }
  };

  const handleGroupDeleted = () => navigation.goBack();
  const handleLeftGroup = () => navigation.goBack();

  return (
    <SafeAreaView style={styles.safeArea}>
      <GroupDetails
        groupName={name}
        profileImage={image}
        memberCount={member}
        isAdmin={isAdmin}
        groupId={groupId}
        onGroupDeleted={handleGroupDeleted}
        onLeftGroup={handleLeftGroup}
        onLeaveGroup={handleLeaveGroup}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item._id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        {hasJoined ? (
          <Animated.View style={styles.inputArea}>
            <TextInput
              style={styles.textInput}
              placeholder="Écrire un message..."
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={onPressSend}
              blurOnSubmit={false}
            />
            <Animated.View style={{ transform: [{ scale: sendAnim }] }}>
              <TouchableOpacity
                onPress={onPressSend}
                disabled={!inputText.trim()}
                style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
              >
                <Text style={styles.sendBtnText}>➤</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        ) : (
          <View style={styles.joinContainer}>
            <TouchableOpacity style={styles.joinButton} onPress={handleJoinGroup}>
              <Text style={styles.joinButtonText}>Rejoindre le groupe</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>

      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer chatColor="#00BFFF" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: THEME.background },
  container: { flex: 1, paddingTop: 10 },
  messagesContainer: { paddingHorizontal: 12, paddingBottom: 10 },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 6,
    maxWidth: width * 0.8,
    alignItems: 'flex-end',
  },
  alignLeft: { justifyContent: 'flex-start' },
  alignRight: { justifyContent: 'flex-end', alignSelf: 'flex-end' },
  bubble: {
    borderRadius: 25,
    paddingVertical: 8,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  bubbleLeft: {
    borderTopLeftRadius: 0,
    backgroundColor: THEME.messageBackgroundLeft,
  },
  bubbleRight: {
    borderTopRightRadius: 0,
    backgroundColor: THEME.messageBackgroundRight,
    shadowColor: '#3b62d9',
    shadowOpacity: 0.4,
  },
  textMessage: { fontSize: 16, fontWeight: '500' },
  textLeft: { color: THEME.textLeft },
  textRight: { color: THEME.textRight },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
    opacity: 0.6,
  },
  avatarImage: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginHorizontal: 8,
    backgroundColor: '#ddd',
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.inputBackground,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#F7F7F7',
    borderRadius: 20,
    maxHeight: 100,
  },
  sendBtn: {
    marginLeft: 8,
    backgroundColor: THEME.accent,
    borderRadius: 20,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#aaa' },
  sendBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  joinContainer: {
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  joinButton: {
    backgroundColor: '#00BFFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
  },
  joinButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  footerContainer: {
    borderTopColor: '#ccc',
    borderTopWidth: 1,
  },
});