import React from 'react';
import { StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import GridIcon from './GridIcon';

export default function BottomNav() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.nav, { paddingBottom: insets.bottom || 0 }]}>
      <TouchableOpacity onPress={() => navigation.navigate('Page')}>
        <MaterialCommunityIcons name="access-point" size={30} color="black" />
      </TouchableOpacity>

      <TouchableOpacity>
        <Ionicons name="chatbubble-ellipses" size={30} color="black" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('HomePage')}>
        <GridIcon size={36} color="#00BFFF" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Post')}>
        <Feather name="send" size={30} color="black" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Profil')}>
        <Ionicons name="person-circle" size={30} color="black" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
   
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    width: '100%',
    bottom: 0,
    position: 'absolute',
  },
});
