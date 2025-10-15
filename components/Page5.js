import React, { useState, useEffect } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  TouchableOpacity,
  useWindowDimensions,
  Platform
} from "react-native";
import { useNavigation } from '@react-navigation/native'; 
import Button from "./ReusableComponents/Button";

export default function Page5() {
  const navigation = useNavigation();
  const [activeCircle, setActiveCircle] = useState(3); 
  const circles = [0, 1, 2, 3];
  const { width, height } = useWindowDimensions();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);  
  
  const handleCirclePress = (index) => {
    setActiveCircle(index); 
    switch (index) {
      case 0:
        navigation.replace("Page2");
        break;
      case 1:
        navigation.replace("Page3");
        break;
      case 2:
        navigation.replace("Page4");
        break;
      default:
        navigation.replace("Page5");
    }
  };

  const circleSize = Math.min(width * 0.04, 15);
  const circleRadius = Math.min(width * 0.02, 10);
  const circleMargin = Math.min(width * 0.01, 5);

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === 'ios' ? height * 0.08 : height * 0.05 }]}>
      <Image 
        source={require("../assets/logo.png")} 
        style={{
          width: width * 0.6,
          height: height * 0.1,
          marginBottom: height * 0.02,
          resizeMode: "contain"
        }}
      />
      
      <Image 
        source={require("../assets/page2.png")} 
        style={{
          width: width * 0.9,
          height: height * 0.3,
          marginVertical: height * 0.03,
          resizeMode: "contain"
        }}
      />
      
      <Text style={[styles.Text, { 
        fontSize: Math.min(width * 0.06, 24),
        marginTop: height * 0.02,
        marginBottom: height * 0.01
      }]}>
        Start Your Learning Adventure Today
      </Text>
      
      <Text 
        style={[styles.p, { 
          fontSize: Math.min(width * 0.035, 16),
          marginVertical: height * 0.02,
          marginHorizontal: width * 0.08,
          lineHeight: Math.min(width * 0.045, 22)
        }]} 
        numberOfLines={4}
      >
        Create a free account to access all educational content, join
        interactive communities, and enjoy live streaming. Begin your EduSpace
        journey now!
      </Text>

      <View style={[styles.buttonContainer, { marginTop: height * 0.02 }]}>
        <Button text="LOGIN" onPress={() => (navigation.navigate("Login"))} />
      </View>
     
      <View style={[styles.circlesContainer, { 
        bottom: Platform.OS === 'ios' ? height * 0.08 : height * 0.05,
        gap: width * 0.02
      }]}>
        {circles.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.circleBase,
              {
                width: circleSize,
                height: circleSize,
                borderRadius: circleRadius,
                marginHorizontal: circleMargin
              },
              item === activeCircle ? styles.circleColore : styles.circle
            ]}
            onPress={() => handleCirclePress(item)} 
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
  },
  Text: {
    color: "#4CC9FE",
    fontWeight: "bold",
    textAlign: "center",
  },
  p: {
    textAlign: "center",
    color: "#666",
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  circlesContainer: {
    flexDirection: "row",
    position: 'absolute',
    alignSelf: "center",
    marginTop:5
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