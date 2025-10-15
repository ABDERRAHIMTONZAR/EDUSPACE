import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';

const CommentSection = ({ videoId }) => {
  const { user } = useUserStore();  
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = 'http://172.20.10.5:6005'; // Remplace par ton IP locale ou domaine

  // Fetch comments
  const fetchComments = async () => {
    try {
      const response = await axios.get(`${API_URL}/${videoId}/AllComments`);
      setComments(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des commentaires :', error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleAddComment = async () => {
    if (newComment.trim() === '') return;

    const commentData = {
      videoId,
      user: user.name, 
      text: newComment
    };
    console.log(commentData);

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/addComment`, commentData);
      setComments(prev => [response.data, ...prev]);
      setNewComment('');
    } catch (error) {
      console.error('Erreur lors de l\'ajout du commentaire :', error);
    } finally {
      setLoading(false);
    }
  };

  const renderComment = ({ item }) => (
    <View style={styles.commentContainer}>
      <View style={styles.commentHeader}>
        <Text style={styles.userName}>{item.user}</Text>
        <Text style={styles.commentDate}>{item.date}</Text>
      </View>
      <Text style={styles.commentText}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={90}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="Ajouter un commentaire..."
            placeholderTextColor="#999"
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity
            style={[styles.postButton, newComment.trim() === '' && { opacity: 0.6 }]}
            onPress={handleAddComment}
            disabled={newComment.trim() === '' || loading}
          >
            <Text style={styles.postButtonText}>Publier</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.commentsList}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun commentaire trouvé</Text>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  commentsList: {
    padding: 15,
    paddingBottom: 80,
    backgroundColor: '#FFFFFF'
  },
  commentContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  userName: {
    fontWeight: 'bold',
    color: '#333',
  },
  commentDate: {
    color: '#999',
    fontSize: 12,
  },
  commentText: {
    color: '#333',
    lineHeight: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
    marginRight: 10,
  },
  postButton: {
    backgroundColor: '#00BFFF',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  postButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default CommentSection;