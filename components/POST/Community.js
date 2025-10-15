import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import CommunityCard from './CommunityCard';
import TopnavbarPost from './TopnavbarPost';
import { useEffect, useState } from 'react';
import axios from 'axios';

const Community = () => {
    const navigation = useNavigation();
    const [communityData, setCommunityData] = useState([]);
    const [loading, setLoading] = useState(true);

    
    useEffect(() => {
        const fetchCommunities = async () => {
          try {
            const response = await fetch("http://172.20.10.5:6005/allCommunaute");
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setCommunityData(data);
          } catch (error) {
            console.error('Error fetching communities:', error);
          } finally {
            setLoading(false);
          }
        };
      
        fetchCommunities();
      }, []);
      
    return (
        <View style={styles.container}>
            <TopnavbarPost />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-left-bold-circle-outline" size={40} color={'black'} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Community</Text>
            </View>

            <SafeAreaView style={{ flex: 1 }}>
                {loading ? (
                    <ActivityIndicator size="large" color="#000" />
                ) : (
                    <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                        {communityData.map((item) => (
                            <CommunityCard key={item._id} community={item} />
                        ))}
                    </ScrollView>
                )}
            </SafeAreaView>
        </View>
    );
};

export default Community;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        height: 60,
        position: 'relative',
        marginLeft: 15,
        gap: 75,
    },
    backIcon: {
        position: 'absolute',
        left: 10,
        zIndex: 1,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
});