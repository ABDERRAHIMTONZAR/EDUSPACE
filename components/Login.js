// Login.js (شاشة تسجيل الدخول)
import React, { useEffect } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Button from "./ReusableComponents/Button";
import Icon from "react-native-vector-icons/FontAwesome";

import { useOAuth, useUser, useAuth } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";

import { useUserStore } from "../Zustand/store";

WebBrowser.maybeCompleteAuthSession();

const { width } = Dimensions.get("window");

export default function Login() {
  const navigation = useNavigation();

  // Hooks Clerk
  const { user: clerkUser } = useUser();
  const { getToken } = useAuth();

  // Zustand setters فقط
  const setUser = useUserStore((state) => state.setUser);
  const setToken = useUserStore((state) => state.setToken);

  // OAuth strategies
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startFacebook } = useOAuth({ strategy: "oauth_facebook" });

  // useEffect عند تغيير المستخدم من Clerk
  useEffect(() => {
    if (clerkUser) {
      (async () => {
        try {
          console.log("✅ User authenticated:", clerkUser.emailAddresses[0].emailAddress);

          const token = await getToken();
          console.log("Token obtenu:", token);

          const response = await fetch("http://172.20.10.5:6005/api/auth/clerk", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            console.error("❌ Backend authentication failed", response.status);
            return;
          }

          const data = await response.json();
          console.log("Réponse backend:", data);

          setUser(data.user);
          setToken(token);

          navigation.navigate("HomePage");
        } catch (error) {
          console.error("❌ Erreur API backend:", error);
        }
      })();
    }
  }, [clerkUser]);

  // Login Google
  const handleGoogleLogin = async () => {
    try {
      if (clerkUser) {
        console.log("Utilisateur déjà connecté.");
        return;
      }
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId) {
        await setActive({ session: createdSessionId });
        console.log("Connexion Google réussie");
      }
    } catch (error) {
      console.error("Erreur login Google:", error);
    }
  };

  // Login Facebook
  const handleFacebookLogin = async () => {
    try {
      console.log("🔄 Début de la connexion Facebook");
      
      if (clerkUser) {
        console.log("⚠️ Utilisateur déjà connecté");
        return;
      }

      console.log("📱 Lancement du flux OAuth Facebook");
      const result = await startFacebook();
      console.log("📱 Résultat complet OAuth:", JSON.stringify(result, null, 2));

      const { createdSessionId, setActive } = result;
      console.log("📱 Session ID:", createdSessionId);

      if (createdSessionId) {
        console.log("✅ Session créée, activation en cours...");
        await setActive({ session: createdSessionId });
        console.log("✅ Connexion Facebook réussie");
      } else {
        console.log("❌ Pas de session créée");
        console.log("❌ Détails de l'erreur:", {
          result: result,
          clerkUser: clerkUser,
          auth: await getToken()
        });
      }
    } catch (error) {
      console.error("❌ Erreur détaillée login Facebook:", {
        message: error.message,
        stack: error.stack,
        name: error.name,
        code: error.code
      });
    }
  };

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo.png")} style={{ marginBottom: 30 }} />

      <View style={styles.container1}>
        <TouchableOpacity style={styles.Button} onPress={handleGoogleLogin}>
          <Icon name="google" size={24} color="#DB4437" />
          <Text style={styles.Text2}>Sign in with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.Button} onPress={handleFacebookLogin}>
          <Icon name="facebook" size={24} color="#1877F2" />
          <Text style={styles.Text2}>Sign in with Facebook</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.Button} onPress={() => navigation.navigate("Scanner")}>
          <Icon name="qrcode" size={24} color="#000" />
          <Text style={styles.Text2}>Sign in with QR CODE</Text>
        </TouchableOpacity>

        <Text style={{ fontWeight: "bold", fontSize: 20, marginVertical: 15 }}>or</Text>

        <Button text="Sign in with Email" onPress={() => navigation.navigate("Login2")} />

        <Text style={styles.Text2}>Don't have an account?</Text>

        <TouchableOpacity onPress={() => navigation.navigate("Createaccount")}>
          <Text style={{ color: "#4CC9FE" }}>Create a new account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  container1: {
    width: "100%",
    alignItems: "center",
  },
  Text2: {
    fontWeight: "bold",
    marginLeft: 15,
  },
  Button: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: width * 0.8,
    marginVertical: 5,
  },
});
