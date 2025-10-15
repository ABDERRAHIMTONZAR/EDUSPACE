import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';

export default function VideoDetails({ title, views, date, desc }) {
  const [showDescription, setShowDescription] = useState(false);
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.metaContainer}>
        <Text style={styles.meta}>{views} views • {date} ago</Text>
        
        <TouchableOpacity 
          onPress={() => setShowDescription(!showDescription)}
          style={styles.toggleButton}
        >
          <Text style={styles.toggleText}>
            {showDescription ? 'Show less' : 'Show more'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {showDescription && (
        <View style={styles.descContainer}>
          <Text style={styles.descText}>{desc}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000',
    lineHeight: 24,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  meta: {
    color: '#606060',
    fontSize: 14,
  },
  toggleButton: {
    padding: 4,
  },
  toggleText: {
    color: '#065fd4',
    fontSize: 14,
    fontWeight: '500',
  },
  descContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#065fd4',
  },
  descText: {
    color: '#606060',
    fontSize: 14,
    lineHeight: 20,
  },
});