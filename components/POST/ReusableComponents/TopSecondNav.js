import { View, Text, StyleSheet,TouchableOpacity, SafeAreaView } from 'react-native'
import React from 'react'
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

const TopSecondNav = ({title}) => {
    const navigation = useNavigation();
    return (
        <SafeAreaView style={styles.cntnr}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconContainer}>
                    <Ionicons name="arrow-left-bold-circle-outline" size={32} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.title}>{title}</Text>
            </View>
        </SafeAreaView>
    )
}

export default TopSecondNav;

const styles = StyleSheet.create({
    cntnr: {
        backgroundColor: '#4CC9FE',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#4CC9FE',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    iconContainer: {
        marginRight: 12,
        padding: 4,
    },
    title: {
        fontSize: 22,
        fontWeight: '600',
        color: '#fff',
    },
})