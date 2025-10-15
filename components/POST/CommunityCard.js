import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useUserStore } from '../../Zustand/store';

const CommunityCard = ({ community }) => {
    const navigation = useNavigation();
    const [isAdmin, setIsAdmin] = useState(false);
    const [joined, setJoined] = useState(false);
    const [memberCount, setMemberCount] = useState(community.nbrAbonnes);
    const { user } = useUserStore();

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                console.log('Fetching admin status for:', {
                    communityId: community._id,
                    userId: user.id
                });
                const resAdmin = await axios.get(`http://172.20.10.5:6005/isAdmin/${community._id}/${user.id}`);
                console.log('Admin status response:', resAdmin.data);
                setIsAdmin(resAdmin.data.isAdmin);

                console.log('Fetching member status for:', {
                    communityId: community._id,
                    userId: user.id
                });
                const resMember = await axios.get(`http://172.20.10.5:6005/isMember/${community._id}/${user.id}`);
                console.log('Member status response:', resMember.data);
                setJoined(resMember.data.isMember);
            } catch (err) {
                console.error('Error in fetchStatus:', {
                    message: err.message,
                    status: err.response?.status,
                    data: err.response?.data,
                    url: err.config?.url
                });
            }
        };

        fetchStatus();
    }, [community._id]);

    const handleNavigateToProfile = () => {
        navigation.navigate('CommunityProfile', {
            community: community,
            joined: joined,
            memberCount: community.nbrAbonnes
        });
    };

    const handleToggleJoin = async () => {
        try {
            const res = await axios.post('http://172.20.10.5:6005/toggleMembership', {
                communauteId: community._id,
                userId: user.id,
            });

            setJoined(res.data.joined);
            setMemberCount(prev => prev + (res.data.joined ? 1 : -1));
        } catch (err) {
            console.error('Error toggling membership:', err);
        }
    };

    return (
        <TouchableOpacity style={styles.container} onPress={handleNavigateToProfile}>
            <View style={styles.card}>
                <Image source={{ uri: community.profil }} style={styles.image} />
                <View style={styles.textContainer}>
                    <Text style={styles.name}>{community.nom}</Text>
                    <Text style={styles.members}>{memberCount} members</Text>
                </View>
                {!isAdmin && (
                    <TouchableOpacity
                        style={[styles.joinButton, joined && styles.joinedStyle]}
                        onPress={handleToggleJoin}
                    >
                        <Text style={[styles.joinText, joined && styles.joinedText]}>
                            {joined ? 'Joined' : 'Join'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};


const styles = StyleSheet.create({
    container: {
        marginVertical: 6,
        paddingHorizontal: 10,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
    },
    image: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    name: {
        fontWeight: 'bold',
        color: '#3B82F6',
    },
    members: {
        color: 'gray',
        fontSize: 12,
    },
    joinButton: {
        backgroundColor: 'green',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    joinText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    joinedStyle: {
        backgroundColor: '#E0F2F1',
    },
    joinedText: {
        color: 'green',
    },
});

export default CommunityCard;
