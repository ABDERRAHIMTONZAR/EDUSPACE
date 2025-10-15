import React from 'react';
import { Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

export default function CategoryButton({ title, isSelected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.btn, isSelected && styles.selectedBtn]} 
      onPress={onPress} 
      activeOpacity={0.7} 
    >
      <Text style={[styles.text, isSelected && styles.selectedText]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: '#f2f2f2',
    paddingVertical: 5,  
    paddingHorizontal: 6,
    borderRadius: 20,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
   
    borderWidth: 1,   
    borderColor: '#e1e1e1',
    transition: 'background-color 0.3s ease', 

    ...Platform.select({
      android: {
        elevation: 1,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
      },
    }),
  },
  selectedBtn: {
    backgroundColor: '#00BFFF' , 
    borderColor: '#00BFFF',
  },
  text: {
    fontSize: 16,  
    color: '#333',
    fontWeight: '600',
    lineHeight: 20     ,   
    textAlign: 'center',  
  },
  selectedText: {
    color: '#fff',  },
});