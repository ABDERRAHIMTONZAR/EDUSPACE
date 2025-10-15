import React from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, Dimensions } from "react-native";

const { width, height } = Dimensions.get('window');

export default function Child({ logo, image, titre, text, circles, activeCircle, onCirclePress }) {
  return (
    <View style={styles.container}>
      <Image 
        source={logo} 
        style={{
          width: width * 0.6,
          height: height * 0.1,
          marginBottom: height * 0.02,
          resizeMode: "contain"
        }}
      />
      <Image 
        source={image} 
        style={{
          width: width * 0.8,
          height: height * 0.4,
          resizeMode: "contain",
          marginVertical: height * 0.02
        }}
      />
      <Text style={[styles.Text, { fontSize: Math.min(width * 0.08, 30) }]}>
        {titre}
      </Text>
      <Text 
        style={[styles.p, { 
          fontSize: Math.min(width * 0.04, 16),
          lineHeight: Math.min(width * 0.05, 22)
        }]} 
        numberOfLines={4}
      >
        {text}
      </Text>

      <View style={styles.circlesContainer}>
        {circles.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.circleBase,
              {
                width: Math.min(width * 0.04, 15),
                height: Math.min(width * 0.04, 15),
                borderRadius: Math.min(width * 0.02, 10),
                marginHorizontal: Math.min(width * 0.01, 5)
              },
              item === activeCircle ? styles.circleColore : styles.circle
            ]}
            onPress={() => onCirclePress(item)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingTop: height * 0.08,
  },
  Text: {
    color: "#4CC9FE",
    fontWeight: "bold",
    textAlign: "center",
    marginTop: height * 0.02,
  },
  p: {
    marginVertical: height * 0.02,
    marginHorizontal: width * 0.06,
    textAlign: "center",
  },
  circlesContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: height * 0.06,
    width: "100%",
    gap: width * 0.02,
  },
  circleBase: {
    backgroundColor: "#ccc",
  },
  circle: {
    backgroundColor: "#ccc",
  },
  circleColore: {
    backgroundColor: "#4CC9FE",
  },
});
