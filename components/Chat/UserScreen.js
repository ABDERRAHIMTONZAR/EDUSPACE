import React from 'react';
import { View, StyleSheet } from 'react-native';
import UserProfile from './components/UserProfile';  // Import the component

export default function UserScreen() {
  // Handle the ban user action
  const handleBanUser = () => {
    console.log('User has been banned');
    // Perform the ban action here (e.g., navigate or update state)
  };

  return (
    <View style={styles.container}>
      <UserProfile
        userName="MR.AHMEd"
        followerCount="1K"
        onBanUser={handleBanUser}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 20,
  },
});
