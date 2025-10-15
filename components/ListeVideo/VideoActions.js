import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Modal, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import CommentSection from './CommentSection';
import { useUserStore } from '../../Zustand/store';

export default function VideoActions({ videoId }) {
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [likeCount, setLikeCount] = useState(videoId.likes || 0);
  const [dislikeCount, setDislikeCount] = useState(videoId.dislikes || 0);
  const { user } = useUserStore();
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showComments, setShowComments] = useState(false);

  const reportOptions = [
    { id: 1, icon: 'school-off', label: 'Non-Educational Content', description: 'Content lacks educational value' },
    { id: 2, icon: 'alert-circle', label: 'Misleading Content', description: 'Content is deceptive or misleading' },
    { id: 3, icon: 'cancel', label: 'Deceptive Content', description: 'Content is intentionally deceptive' },
    { id: 4, icon: 'block-helper', label: 'Inappropriate Content', description: 'Content is offensive or inappropriate' },
    { id: 5, icon: 'account-alert', label: 'Unsuitable for Audience', description: 'Content not suitable for viewers' },
    { id: 6, icon: 'content-copy', label: 'Stolen Content', description: 'Content is duplicated or stolen' },
  ];

  const API_URL = 'http://172.20.10.5:6005';

  const handleFeedback = async (type) => {
    try {
      const response = await axios.put(`${API_URL}/videos/${videoId}/feedback`, {
        type,
        userId: user.id
      });

      const { likes, dislikes } = response.data;
      setLikeCount(likes);
      setDislikeCount(dislikes);
      setSelectedFeedback(type);
    } catch (error) {
      console.error('Erreur feedback:', error);
      Alert.alert('Erreur', error.response?.data?.message || 'Impossible d\'envoyer votre réaction.');
    }
  };

  const handleReport = async (option) => {
    setSelectedReport(option);
    setShowReportModal(false);

    try {
      await axios.post(`${API_URL}/videos/${videoId._id}/report`, {
        reason: option.label,
        description: option.description,
        userId: user._id
      });

      Alert.alert(
        'Report Submitted',
        `You reported: ${option.label}\n\nReason: ${option.description}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Erreur lors du report:', error);
      Alert.alert('Erreur', 'Le signalement a échoué. Veuillez réessayer.');
    }
  };

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity style={styles.action} onPress={() => handleFeedback('like')}>
          <Feather
            name="thumbs-up"
            size={22}
            color={selectedFeedback === 'like' ? "#3B82F6" : "black"}
          />
          <Text style={[styles.label, selectedFeedback === 'like' && { color: "#3B82F6" }]}>
            Like {likeCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.action} onPress={() => handleFeedback('dislike')}>
          <Feather
            name="thumbs-down"
            size={22}
            color={selectedFeedback === 'dislike' ? "#EF4444" : "black"}
          />
          <Text style={[styles.label, selectedFeedback === 'dislike' && { color: "#EF4444" }]}>
            Dislike {dislikeCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.action} onPress={() => setShowComments(!showComments)}>
          <Feather name="message-square" size={22} color={showComments ? "#3B82F6" : "black"} />
          <Text style={[styles.label, showComments && { color: "#3B82F6" }]}>Comment</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.action} onPress={() => setShowReportModal(true)}>
          <MaterialCommunityIcons
            name="flag-outline"
            size={22}
            color={selectedReport ? "#EF4444" : "black"}
          />
          <Text style={[styles.label, selectedReport && { color: "#EF4444" }]}>Report</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Report */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showReportModal}
        onRequestClose={() => setShowReportModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Report Content</Text>
            <Text style={styles.modalSubtitle}>Select a reason for reporting</Text>
            <ScrollView style={styles.optionsContainer}>
              {reportOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.reportOption}
                  onPress={() => handleReport(option)}
                >
                  <MaterialCommunityIcons
                    name={option.icon}
                    size={24}
                    color="#64748B"
                  />
                  <View style={styles.reportTextContainer}>
                    <Text style={styles.reportLabel}>{option.label}</Text>
                    <Text style={styles.reportDescription}>{option.description}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowReportModal(false)}>
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Comment Section */}
      {showComments && (
        <View style={{ flex: 1, backgroundColor: '#fff', marginTop: 20 }}>
          <CommentSection videoId={videoId} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
  },
  label: {
    fontSize: 12,
    color: 'black',
    marginTop: 4,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
    color: '#1F2937',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 15,
    textAlign: 'center',
  },
  optionsContainer: {
    maxHeight: '70%',
  },
  reportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  reportTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  reportLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  reportDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  closeButton: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#1F2937',
    fontWeight: '500',
  },
});