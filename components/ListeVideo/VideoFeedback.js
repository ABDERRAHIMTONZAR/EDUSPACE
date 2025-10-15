import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const VideoFeedback = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const feedbackOptions = [
    {
      id: 1,
      icon: 'school',
      label: 'Non-Educational Content',
      description: 'Le contenu ne fournit pas de valeur éducative'
    },
    {
      id: 2,
      icon: 'warning',
      label: 'Misleading Content',
      description: 'Le contenu induit en erreur ou est trompeur'
    },
    {
      id: 3,
      icon: 'highlight-off',
      label: 'Deceptive Content',
      description: 'Le contenu est délibérément trompeur'
    },
    {
      id: 4,
      icon: 'block',
      label: 'Inappropriate or Offensive Content',
      description: 'Le contenu est inapproprié ou offensant'
    },
    {
      id: 5,
      icon: 'person-outline',
      label: 'Content Not Suitable for the Audience',
      description: 'Le contenu ne convient pas au public cible'
    },
    {
      id: 6,
      icon: 'content-copy',
      label: 'Stolen or Duplicate Content',
      description: 'Le contenu est volé ou dupliqué'
    }
  ];

  const handleSubmitFeedback = (option) => {
    setSelectedOption(option);
    setShowModal(false);
    
    Alert.alert(
      'Feedback Submitted',
      `You reported: ${option.label}\n\n${option.description}`,
      [
        { text: 'OK', onPress: () => {
          // Ici vous pouvez ajouter la logique pour envoyer le feedback à votre backend
          console.log('Feedback sent:', option);
        }}
      ]
    );
  };

  return (
    <View style={styles.container}>
      
      <TouchableOpacity
        style={styles.feedbackButton}
        onPress={() => setShowModal(true)}
      >
        <MaterialIcons name="report" size={24} color="#EF4444" />
        <Text style={styles.feedbackButtonText}>Report Content</Text>
      </TouchableOpacity>

     
      <Modal
        animationType="slide"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Report Video Content</Text>
            <Text style={styles.modalSubtitle}>
              Please select the reason for your report
            </Text>

            <View style={styles.optionsContainer}>
              {feedbackOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    selectedOption?.id === option.id && styles.selectedOption
                  ]}
                  onPress={() => handleSubmitFeedback(option)}
                >
                  <MaterialIcons 
                    name={option.icon} 
                    size={24} 
                    color={selectedOption?.id === option.id ? '#EF4444' : '#64748B'} 
                  />
                  <View style={styles.optionTextContainer}>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                    <Text style={styles.optionDescription}>{option.description}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginLeft: 'auto',
  },
  feedbackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
  },
  feedbackButtonText: {
    marginLeft: 8,
    color: '#EF4444',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#1F2937',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectedOption: {
    backgroundColor: '#FEE2E2',
  },
  optionTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  optionDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  cancelButton: {
    marginTop: 8,
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    color: '#1F2937',
    fontWeight: '500',
  },
});

export default VideoFeedback;