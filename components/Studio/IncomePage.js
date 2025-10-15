import React, { useState, useEffect } from 'react';
import { Alert, View, ScrollView, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from 'react-native-vector-icons'; 
import Icon from "react-native-vector-icons/FontAwesome";
import Navbar from './ComponentsReutilisable/NavBar';  
import { useNavigation } from '@react-navigation/native';
import Footer from './ComponentsReutilisable/Footer';
import * as Linking from 'expo-linking';

const clientId = 'AdRZCi28eL-04nEULUPx3RBpN-HTk1tJN-Tkgroh5M1UozgCiZAOtYv-kffUAudJBV-mzCtcN9oHdQbK';
const redirectUri = 'https://9ace-41-92-13-125.ngrok-free.app/paypal/callback';
const backendUrl =  'https://9ace-41-92-13-125.ngrok-free.app';

export default function ConnexionPayPal() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const [isPaypalConnected, setIsPaypalConnected] = useState(false);
  const [isBrowserOpen, setIsBrowserOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const checkInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) handleDeepLink({ url: initialUrl });
    };
  
    const subscription = Linking.addEventListener('url', handleDeepLink);
    checkInitialURL();
  
    return () => {
      subscription.remove();
    };
  }, []);
  const handleDeepLink = (event) => {
    const { url } = event;
    console.log('Received URL:', url);
    
    try {
      const params = Linking.parse(url);
      console.log('Parsed parameters:', params);
      
      if (params.queryParams?.data) {
        const data = JSON.parse(decodeURIComponent(params.queryParams.data));
        console.log('Received data:', data);
        
        if (data.status === 'success' && data.userInfo) {
          setIsPaypalConnected(true);
          setError("");
          setIsLoading(false);
          
          // Close PayPal browser
          WebBrowser.dismissBrowser();
          setIsBrowserOpen(false);
          
          // Redirect via deep link
          const redirectUrl = `eduspace://income?status=success&userInfo=${encodeURIComponent(JSON.stringify(data.userInfo))}`;
          Linking.openURL(redirectUrl);
        }
      } else if (params.queryParams?.error) {
        const errorMessage = decodeURIComponent(params.queryParams.error);
        console.error('Received error:', errorMessage);
        Alert.alert('Error', errorMessage);
      }
    } catch (error) {
      console.error('Error processing URL:', error);
      Alert.alert('Error', 'An error occurred while processing the response');
    }
  };

  const handleSubmit = async () => {
    if (!isPaypalConnected) {
      const success = await seConnecter();
      if (!success) return;
    }
    
    if (!checked) {
      setError("Please accept the terms and conditions.");
      return;
    }
    
    navigation.replace("WithdrawPage");
  };

  const seConnecter = async () => {
    try {
      console.log('[1] Début de la fonction seConnecter');
      setIsLoading(true);
      
      if (isBrowserOpen) {
        console.log('[2] Annulation de la session existante');
        WebBrowser.dismissBrowser();
        setIsBrowserOpen(false);
      }
  
      const authUrl = `https://www.sandbox.paypal.com/signin/authorize?client_id=${clientId}&response_type=code&scope=openid&redirect_uri=${encodeURIComponent(redirectUri)}`;
      console.log('[3] URL PayPal:', authUrl);
      
      const result = await WebBrowser.openBrowserAsync(authUrl);
      console.log('[4] Résultat du navigateur:', result);
      
      // Attendre un peu plus longtemps pour la redirection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const url = await Linking.getInitialURL();
      console.log('[5] URL initiale:', url);
      
      if (url) {
        const urlObj = new URL(url);
        const code = urlObj.searchParams.get('code');
        console.log('[6] Code reçu:', code);
        
        if (code) {
          try {
            const response = await fetch(`${backendUrl}/paypal/callback?code=${code}`);
            console.log('[7] Réponse du serveur:', response.status);
            
            if (!response.ok) {
              throw new Error(`Erreur serveur: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('[8] Données reçues:', data);
            
            if (data.status === 'success') {
              setIsPaypalConnected(true);
              setIsLoading(false);
              
              // Fermer le navigateur PayPal
              WebBrowser.dismissBrowser();
              setIsBrowserOpen(false);
              
              // Redirection via deep link
              const redirectUrl = `eduspace://income?status=success`;
              Linking.openURL(redirectUrl);
            } else {
              throw new Error(data.message || 'Erreur lors de la connexion');
            }
          } catch (error) {
            console.error('[9] Erreur:', error);
            Alert.alert('Erreur', error.message || 'Erreur lors de la connexion au serveur');
          }
        }
      }
    } catch (error) {
      console.error('[10] Erreur globale:', error);
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
      setIsBrowserOpen(false);
    }
  };

  // Add analytics state
  const [analytics, setAnalytics] = useState({
    totalIncome: 0,
    // Add other analytics properties as needed
  });

  // Format total income safely
  const formatTotalIncome = () => {
    if (typeof analytics?.totalIncome === 'number') {
      return analytics.totalIncome.toFixed(2);
    }
    return '0.00';
  };

  return (
    <View style={styles.container}>
      <Navbar avatarUrl={require('../../assets/fondecran.jpg')} />
      
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.header}>
          <Image source={require('../../assets/income.png')} style={styles.logo} resizeMode="contain"/>
          <Text style={styles.title}>Welcome To Page Income</Text>
        </View>

        <Text style={styles.subtitle}>You must choose a withdrawal method</Text>

         <View style={styles.paymentMethods}>
          <TouchableOpacity 
            style={[
              styles.payPalButton,
              isPaypalConnected && { backgroundColor: '#4CAF50' },
              isLoading && { opacity: 0.7 }
            ]} 
            onPress={seConnecter}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Icon name="paypal" size={30} color="white" />
                <Text style={styles.paymentText}>
                  {isPaypalConnected ? 'Connected with PayPal' : 'Connect with PayPal'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Terms & Conditions */}
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>• Legal activities (no fraud, spam, or prohibited content)</Text>
          <Text style={styles.termsText}>• Minimum withdrawal threshold (e.g., $10)</Text>
          <Text style={styles.termsText}>• Secure payment (PayPal, bank transfer)</Text>
          <Text style={styles.termsText}>• Inappropriate content = ban/account deletion</Text>

          <View style={styles.checkboxContainer}>
            <TouchableOpacity 
              style={styles.checkbox} 
              onPress={() => {
                setChecked(!checked);
                setError("");
              }}
            >
              <Icon 
                name={checked ? "check-square" : "square-o"} 
                size={24} 
                color={checked ? "#0061F2" : "black"} 
              />
              <Text style={styles.checkboxText}>I agree to these terms</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {/* Submit Button - Only show if PayPal is connected */}
        <TouchableOpacity 
        style={[
          styles.submitButton,
          (!isPaypalConnected || !checked) && { backgroundColor: '#ccc' }
        ]} 
        onPress={handleSubmit}
        disabled={!isPaypalConnected || !checked}
      >
        <Ionicons name="arrow-forward" size={30} color="white" />
      </TouchableOpacity>
        
      </ScrollView>

      {/* Footer */}
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop:20

  },
  scrollViewContent: {
    paddingTop: 20,
    paddingBottom: 30, 
  },
  header: {
    alignItems: 'center',
    marginVertical: 20,
  },
  logo: {
    width: 250,
    height: 100,
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  paymentMethods: {
    padding: 20,
  },
  payPalButton: {
    backgroundColor: '#0061F2', 
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    padding: 15,
    marginVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  paymentText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  termsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  checkboxText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  submitButton: {
    backgroundColor: 'black',
    padding: 10,
    borderRadius: 30, 
    alignItems: 'center',
    width: 50,
    marginHorizontal: 10,
    justifyContent: 'center', 
    alignSelf: 'flex-end', 
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  incomeContainer: {
    padding: 20,
    marginBottom: 20,
  },
  incomeLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  incomeValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});
