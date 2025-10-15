import React, { useState } from 'react';
import { View, Text, StyleSheet,FlatList, TextInput, TouchableOpacity, Image } from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);
import TopSecondNav from './ReusableComponents/TopSecondNav';


const commentsData = {
    '1': [
    {
        id: 1,
        userName: 'Abdelmalek',
        profileImage: require('../../assets/user.png'),
        text: 'Great question!',
        date: new Date(),
    },
    {
        id: 2,
        userName: 'Amine',
        profileImage: require('../../assets/user1.jpeg'),
        text: 'Start with JavaScript.',
        date: new Date(),
    },
    ],
    '2': [
    {
        id: 3,
        userName: 'Sara',
        profileImage: require('../../assets/user.png'),
        text: 'I want to learn too!',
        date: new Date(),
        },
    {
        id: 4,
        userName: 'Youssef',
        profileImage: require('../../assets/user1.jpeg'),
        text: 'React is powerful.',
        date: new Date(),
    },
    ],
    '3': [
    {
        id: 5,
        userName: 'Fatima',
        profileImage: require('../../assets/page3.png'),
        text: 'Try checking the syntax.',
        date: new Date(),
    },
    {
        id: 6,
        userName: 'Omar',
        profileImage: require('../../assets/user.png'),
        text: 'Need more details.',
        date: new Date(),
    },
    ],
    '4': [
    {
        id: 7,
        userName: 'Ali',
        profileImage: require('../../assets/user.png'),
        text: 'Python is awesome!',
        date: new Date(),
    },
    {
        id: 8,
        userName: 'Nora',
        profileImage: require('../../assets/user1.jpeg'),
        text: 'Use freecodecamp.',
        date: new Date(),
    },
    ],
    '5': [
    {
        id: 9,
        userName: 'Hassan',
        profileImage: require('../../assets/user.png'),
        text: 'Yes it is.',
        date: new Date(),
    },
    {
        id: 10,
        userName: 'Layla',
        profileImage: require('../../assets/page3.png'),
        text: 'Check again though.',
        date: new Date(),
    },
    ],
    '6': [
    {
        id: 11,
        userName: 'Amine',
        profileImage: require('../../assets/user1.jpeg'),
        text: 'Sure, what kind of help?',
        date: new Date(),
    },
    {
        id: 12,
        userName: 'Sara',
        profileImage: require('../../assets/user.png'),
        text: 'Try Khan Academy.',
        date: new Date(),
    },
    ],
};


const CommentsScreen = ({ route }) => {
    const { postId } = route.params;
    const [comments, setComments] = useState(commentsData[postId] || []);
    const [newComment, setNewComment] = useState('');

const handleAddComment = () => {
    if (newComment.trim() !== '') {
        const newCommentObj = {
        id: Date.now(), // unique ID
        userName: 'Abdelmalek', // dynamic later
        profileImage: require('../../assets/user.png'), // dynamic later
        text: newComment.trim(),
        date: new Date(),
        };
        const updatedComments = [...comments, newCommentObj];
        setComments(updatedComments);
        setNewComment('');
        commentsData[postId] = updatedComments;
    }
};

    return (
    <View style={styles.container} >
        <TopSecondNav title="Comments" />
        <FlatList
            data={comments}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
                <View style={styles.commentBox}>
                <Image source={item.profileImage} style={styles.avatar} />
                <View style={{ flex: 1, padding: 5 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={styles.username}>{item.userName}</Text>
                    <Text style={styles.date}>{dayjs(item.date).fromNow()}</Text>
                    </View>
                    <Text style={styles.commentText}>{item.text}</Text>
                </View>
                </View>
            )}
        />

        <View style={styles.inputContainer}>
            <TextInput style={styles.input}
                value={newComment}
                onChangeText={setNewComment}
                placeholder="Write a comment..."
            />

        <TouchableOpacity onPress={handleAddComment}>
            <Ionicons name="send" size={30} color="#007bff" />
        </TouchableOpacity>

        </View>
    </View>
    )
}

export default CommentsScreen;
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff'},
    comment: { fontSize: 14, paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: '#ccc' },
    inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 8,
    paddingHorizontal: 10,
    },
    input: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 14,
    },
    avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    },
    commentBox: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
    },
    username: {
    fontWeight: 'bold',
    fontSize: 14,
    },
    date: {
    fontSize: 12,
    color: 'gray',
    },
    commentText: {
    fontSize: 14,
    marginTop: 2,
    },
});