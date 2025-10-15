

import React from 'react';
import { View, Button, StyleSheet, Linking } from 'react-native';

export default function LiveScreen() {
  const joinMeeting = () => {
    Linking.openURL(
      'https://meet.jit.si/eduspace-tonzar-2025-soutenance'
    );
  };

  return (
    <View style={styles.container}>
      <Button title="🎥 Rejoindre la réunion" onPress={joinMeeting} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});




