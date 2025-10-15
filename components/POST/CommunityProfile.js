import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import UploadPost from './UploadPost';
import { useUserStore } from '../../Zustand/store';
import CommunityPostList from './CommunityPostCard';

const CommunityProfile = () => {
    const { user } = useUserStore();
    const route = useRoute();
    const { community, joined: initialJoined, memberCount: initialCount, updateCommunityStatus } = route.params;

    const [isAdmin, setIsAdmin] = useState(false);
    const [isJoined, setIsJoined] = useState(initialJoined ?? false);
    const [memberCount, setMemberCount] = useState(initialCount ?? community.nbrAbonnes);
    const [refreshKey, setRefreshKey] = useState(0); // Pour forcer le rechargement

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const res = await axios.get(`http://172.20.10.5:6005/isAdmin/${community._id}/${user.id}`);
                setIsAdmin(res.data.isAdmin);
            } catch (err) {
                console.error('Error checking admin:', err);
            }
        };
        fetchAdmin();
    }, [community._id]);

    useFocusEffect(
        useCallback(() => {
            if (route.params?.refresh) {
                setRefreshKey(prev => prev + 1); // Met à jour la clé pour recharger CommunityPostList
            }
        }, [route.params?.refresh])
    );

    const handleToggleJoin = async () => {
        try {
            const res = await axios.post('http://172.20.10.5:6005/toggleMembership', {
                communauteId: community._id,
                userId: user.id,
            });

            const newJoined = res.data.joined;
            const newCount = memberCount + (newJoined ? 1 : -1);

            setIsJoined(newJoined);
            setMemberCount(newCount);

            // Envoie la mise à jour au parent si nécessaire
            if (updateCommunityStatus) {
                updateCommunityStatus({ joined: newJoined, memberCount: newCount });
            }
        } catch (err) {
            console.error('Error toggling membership:', err);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: community.profil }} style={styles.bannerImage} />
            <View style={styles.nameContainerRow}>
                <View>
                    <Text style={styles.communityName}>{community.nom}</Text>
                    <Text style={styles.memberCount}>{memberCount} members</Text>
                </View>

                {!isAdmin && (
                    <TouchableOpacity
                        style={[styles.joinButton, isJoined && styles.joinedStyle]}
                        onPress={handleToggleJoin}
                    >
                        <Text style={[styles.joinText, isJoined && styles.joinedText]}>
                            {isJoined ? 'Joined' : 'Join'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            <UploadPost id={community._id} />
            <CommunityPostList id={community._id} key={refreshKey} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    bannerImage: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    communityName: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    memberCount: {
        fontSize: 16,
        color: 'gray',
        marginTop: 4,
    },
    section: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
    },
    sectionText: {
        fontSize: 15,
        color: '#444',
    },
    nameContainerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    joinButton: {
        backgroundColor: 'green',
        paddingVertical: 6,
        paddingHorizontal: 15,
        borderRadius: 6,
        marginTop: 30,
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

export default CommunityProfile;
