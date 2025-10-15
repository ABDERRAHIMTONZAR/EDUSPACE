import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function GridIcon() {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.box} />
        <View style={styles.box} />
      </View>
      <View style={styles.row}>
        <View style={styles.box} />
        <View style={styles.box} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 36,
    height: 36,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  box: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: '#00BFFF', // لون أزرق سماوي
    margin: 2,
  },
});