import React from 'react';
import { View, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function Footer({ 
  radioColor = "black", 
  chatColor = "black", 
  homeColor = "black", 
  messageColor = "black", 
  profileColor = "black" 
}) {
  const navigation = useNavigation();
  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>

    <View style={styles.container}>
      <TouchableOpacity style={styles.iconButton} onPress={()=>navigation.navigate('Page')}><Ionicons name="radio" size={30} color={radioColor} /></TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={()=>navigation.navigate('Chat')}><Ionicons name="chatbubble-ellipses-outline" size={30} color={chatColor} /></TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={()=>navigation.navigate('HomePage')}><Ionicons name="grid-outline" size={30} color={homeColor} /></TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={()=>navigation.navigate('Post')}><Ionicons name="paper-plane-outline" size={30} color={messageColor} /></TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={()=>navigation.navigate('Profil')}><Ionicons name="person-outline" size={30} color={profileColor} /></TouchableOpacity>
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    backgroundColor: '#fff',
  },
  iconButton: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
});