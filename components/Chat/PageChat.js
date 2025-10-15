import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Text,
} from 'react-native';
import HeaderChat from '../Chat/HeaderChat';
import CartGroupe from '../Chat/CartGroupe';
import Footer from '../LIVE/ReutilisableComponents/Footer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import axios from 'axios';

const PageChat = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await axios.get('http://172.20.10.5:6005/groups-with-users');
        setGroups(response.data);
      } catch (error) {
        console.error('Erreur lors du chargement des groupes:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, []);

  // Filtrer المجموعات حسب نص البحث
  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGroupPress = (groupId, name, member, image) => {
    navigation.navigate('Messager', { groupId, name, member, image });
  };

  return (
    <View style={styles.safeContainer}>
        <HeaderChat searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {loading ? (
        <ActivityIndicator size="large" color="#00BFFF" style={{ marginTop: 30 }} />
      ) : filteredGroups.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 40, color: '#555' }}>
          Aucun groupe disponible.
        </Text>
      ) : (
        <FlatList
          contentContainerStyle={{ paddingBottom: 80 }}
          data={filteredGroups}
          renderItem={({ item }) => {
            const admin = item.admins?.[0]; // أول مدير (إذا موجود)

            return (
              <TouchableOpacity
                onPress={() =>
                  handleGroupPress(item._id, item.name, item.members.length, admin?.urlImage)
                }
                activeOpacity={0.8}
              >
                <CartGroupe
                  groupName={item.name}
                  memberCount={`${item.members.length}`}
                  lastMessage={item.lastMessage || 'Aucun message'}
                  adminImage={admin?.urlImage}
                  adminName={admin?.name}
                />
              </TouchableOpacity>
            );
          }}
          keyExtractor={(item) => item._id}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
        <Footer chatColor="#00BFFF" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  separator: {
    height: 1,
    backgroundColor: '#EAEAEA',
    marginHorizontal: 16,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerContainer: {
    backgroundColor: '#ffffff',
  },
});

export default PageChat;