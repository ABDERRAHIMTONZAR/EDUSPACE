import { StyleSheet, TouchableOpacity, View, Image, TextInput } from 'react-native';
import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';


export default function TopnavbarPost() {
  const [showSearch , setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={require("../../assets/logo.png")} style={styles.img} />
        <View style={styles.icons}>
        <TouchableOpacity onPress={() => navigation.navigate("CreateCommunity")}>
        <Ionicons name="account-multiple-plus" size={30} color="black" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("Community")}>
        <Ionicons name="account-group-outline" size={30} color="black" />
        </TouchableOpacity>

²        </View>
      </View>
      {showSearch && (
        <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#888" style={styles.searchIcon}
          onPress={() => navigation.navigate("Community")}/>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          value={searchText}
          onChangeText={setSearchText}
        />
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  img: {
    width: 120,
    height: 50,
    resizeMode: "contain",
  },
  icons: {
    flexDirection: "row",
    gap: 15,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
    marginTop: 10,
  },

  searchIcon: {
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 16,
  },

});
