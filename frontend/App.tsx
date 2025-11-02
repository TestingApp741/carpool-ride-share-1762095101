import React, { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import { ActivityIndicator, View, StyleSheet, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import RideCreationScreen from './screens/RideCreationScreen';
import RideSearchScreen from './screens/RideSearchScreen';
import ProfileScreen from './screens/ProfileScreen';
import RideDetailsScreen from './screens/RideDetailsScreen';
import ChatScreen from './screens/ChatScreen';
import PaymentScreen from './screens/PaymentScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';

// Types for navigation
type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  RideCreation: undefined;
  RideSearch: undefined;
  Profile: undefined;
  RideDetails: { rideId: string };
  Chat: { chatId: string };
  Payment: { rideId: string };
  AdminDashboard: undefined;
};

export type NavigationProp = StackNavigationProp<RootStackParamList>;

const Stack = createStackNavigator<RootStackParamList>();

// User context types
interface User {
  id: string;
  email: string;
  name: string;
  token: string;
  isAdmin: boolean;
  preferences: {
    smoking: boolean;
    music: boolean;
    pets: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const API_BASE_URL = 'http://localhost:5000/api'; // Adjust as needed for production

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from AsyncStorage on app start
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await AsyncStorage.getItem('user');
        if (userData) {
          const parsedUser: User = JSON.parse(userData);
          setUser(parsedUser);
          axios.defaults.headers.common['Authorization'] = `Bearer ${parsedUser.token}`;
        }
      } catch (error) {
        console.error('Failed to load user from storage', error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      const userData: User = response.data;
      setUser(userData);
      axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
      await AsyncStorage.setItem('user', JSON.stringify(userData));
    } catch (error: any) {
      if (error.response?.data?.message) {
        Alert.alert('Login Failed', error.response.data.message);
      } else {
        Alert.alert('Login Failed', 'An unexpected error occurred.');
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      setUser(null);
      delete axios.defaults.headers.common['Authorization'];
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error signing out', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, { email, password, name });
      const userData: User = response.data;
      setUser(userData);
      axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
      await AsyncStorage.setItem('user', JSON.stringify(userData));
    } catch (error: any) {
      if (error.response?.data?.message) {
        Alert.alert('Registration Failed', error.response.data.message);
      } else {
        Alert.alert('Registration Failed', 'An unexpected error occurred.');
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, signUp, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={user ? 'Home' : 'Login'}
        screenOptions={{
          headerShown: true,
          headerTitleAlign: 'center',
          gestureEnabled: true,
          ...Platform.select({
            ios: { headerBackTitleVisible: false },
            android: {},
          }),
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Carpool Home' }} />
            <Stack.Screen name="RideCreation" component={RideCreationScreen} options={{ title: 'Create Ride' }} />
            <Stack.Screen name="RideSearch" component={RideSearchScreen} options={{ title: 'Search Rides' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Your Profile' }} />
            <Stack.Screen name="RideDetails" component={RideDetailsScreen} options={{ title: 'Ride Details' }} />
            <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
            <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Payment' }} />
            {user.isAdmin && (
              <Stack.Screen
                name="AdminDashboard"
                component={AdminDashboardScreen}
                options={{ title: 'Admin Dashboard' }}
              />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const RootApp = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RootApp;