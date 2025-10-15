import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
import { ClerkProvider } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';
import EditCommunityForm from './components/ListeVideo/EditCommunityForm';
import LiveScreen from './components/LIVE/LiveScreen';
import Acceuil from './components/Acceuil';
import Page2 from './components/Page2';
import Page3 from './components/Page3';
import Page4 from './components/Page4';
import Page5 from './components/Page5';
import Login from './components/Login';
import Createaccount from './components/Createaccount';
import Login2 from './components/Login2';
import TroublePassw from './components/TroublePassw';
import EditPassword from './components/EditPassword';
import Scanner from './components/Scanner';
import HomePage from './components/ListeVideo/HomePage';
import VideoScreen from './components/ListeVideo/VideoScreen';
import VideoUploadForm from './components/ListeVideo/VideoUploadForm';
import Profil from './components/ListeVideo/Profil';
import Page1 from './components/Studio/Page1';
import VideosListPage from './components/Studio/VideosListPage';
import VideoAnalyticsPage from './components/Studio/VideoAnalyticsPage';
import Comment from './components/Studio/Comment';
import IncomePage from './components/Studio/IncomePage';
import WithdrawPage from './components/Studio/WithdrawPage';
import Page from './components/LIVE/Page';
import PageChat from './components/Chat/PageChat';
import Messager from './components/Chat/Messager';
import Post from './components/POST/Post';
import NewPost from './components/POST/ReusableComponents/NewPost'
import CommentsScreen from './components/POST/CommentsScreen'
import Community from './components/POST/Community'
import CreateCommunity from './components/POST/CreateCommunity'
import CommunityProfile from './components/POST/CommunityProfile'
import { CommunityProvider } from "./components/POST/ReusableComponents/CommunityContext";
import CreatorProfile from './components/ListeVideo/CreatorProfile';
import QrCode from './components/ListeVideo/Qrcode';
import { StripeProvider } from '@stripe/stripe-react-native';
import { Linking } from 'react-native';
 enableScreens();

const Stack = createNativeStackNavigator();

const tokenCache = {
  async getToken(key) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (err) {
      return null;
    }
  },
  async saveToken(key, value) {
    try {
      return await SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

export default function App() {
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY}
      tokenCache={tokenCache}
    >
      <CommunityProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Acceuil"
            screenOptions={{
              animationEnabled: true,
              cardStyleInterpolator: ({ current, layouts }) => ({
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0], 
                      }),
                    },
                  ],
                },
              }),
            }}
          >
            <Stack.Screen name="Acceuil" component={Acceuil} options={{ title: "" }} />
            <Stack.Screen name="Page2" component={Page2} options={{ title: "" }} />
            <Stack.Screen name="Page3" component={Page3} options={{ title: "" }} />
            <Stack.Screen name="Page4" component={Page4} options={{ title: "" }} />
            <Stack.Screen name="Page5" component={Page5} options={{ title: "" }} />
            <Stack.Screen name="Login" component={Login} options={{ title: "" }} />
            <Stack.Screen name="Createaccount" component={Createaccount} options={{ title: "" }} />
            <Stack.Screen name="Login2" component={Login2} options={{ title: "" }} />
            <Stack.Screen name="TroublePassw" component={TroublePassw} options={{ title: "" }} />
            
            <Stack.Screen name="Scanner" component={Scanner} options={{ title: "" }} />
            <Stack.Screen name="HomePage" component={HomePage} options={{ headerShown: false }}  />
            <Stack.Screen name="VideoScreen" component={VideoScreen}  options={{ headerShown: false }}  />
            <Stack.Screen name="VideoUploadForm" component={VideoUploadForm}  options={{ headerShown: false }}  />
            <Stack.Screen name="EditPassword" component={EditPassword} options={{ title: "" }}/>
            <Stack.Screen name="Profil" component={Profil} options={{ headerShown: false }}/>
            <Stack.Screen
              name="Page1"
              component={Page1}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="VideosListPage"
              component={VideosListPage}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CreatorProfile"
              component={CreatorProfile}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="VideoAnalyticsPage"
              component={VideoAnalyticsPage}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="EditCommunityForm"
              component={EditCommunityForm}
              options={{ headerShown: false }}
            />
    
            <Stack.Screen
              name="Comment"
              component={Comment}
              options={{ headerShown: false }}
            />
              <Stack.Screen
            name="IncomePage"
            component={IncomePage}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="WithdrawPage"
            component={WithdrawPage}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Page"
            component={Page}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Chat" component={PageChat} options={{ headerShown: false }} />
          <Stack.Screen name="message" component={Messager} options={{ headerShown: false }} />
          {/* partie Post */}

          <Stack.Screen name='Post' component={Post} options={{ headerShown: false }}/>
          <Stack.Screen name='NewPost' component={NewPost} options={{ headerShown: false }}/>
          <Stack.Screen name='Comments' component={CommentsScreen} options={{ headerShown: false }}/>
          <Stack.Screen name='Community' component={Community} options={{ headerShown: false }}/>
          <Stack.Screen name='CreateCommunity' component={CreateCommunity} options={{ headerShown: false }}/>
          <Stack.Screen name="CommunityProfile" component={CommunityProfile} options={{ headerShown: false }}/>
          <Stack.Screen name="LiveScreen" component={LiveScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="QrCode" component={QrCode} options={{ headerShown: false }}/>
          <Stack.Screen name="Messager" component={Messager} options={{ headerShown: false }}/>

          </Stack.Navigator>
        </NavigationContainer>
      </CommunityProvider>
    </ClerkProvider>
  );
}

