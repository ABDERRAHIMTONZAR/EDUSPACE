import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from 'react-native-vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function Footer() {
  const navigation = useNavigation();
  const route = useRoute();
  const [activeIcon, setActiveIcon] = useState(route.name);

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.footer}>
        <Ionicons
          name="home"
          size={30}
          color={activeIcon === "Page1" ? "#4CC9FE" : "black"} 
          style={styles.iconButton}
          onPress={() => navigation.navigate('Page1')}
        />
        <Ionicons
          name="list"
          size={30}
          color={(activeIcon === "VideosListPage" || activeIcon === "VideoAnalyticsPage") ? "#4CC9FE" : "black"} 
          style={styles.iconButton}
          onPress={() => navigation.navigate('VideosListPage')}
        />

        <FontAwesome
          name="comment"
          size={30}
          color={activeIcon === "Comment" ? "#4CC9FE" : "black"} 
          style={styles.iconButton}
          onPress={() => navigation.navigate('Comment')}
        />
        <FontAwesome
          name="dollar"
          size={30}
          color={(activeIcon === "IncomePage" || activeIcon==="WithdrawPage") ? "#4CC9FE" : "black"} 
          style={styles.iconButton}
          onPress={() => navigation.navigate('IncomePage')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#fff',
  },
  footer: {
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
