
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useCart } from '@/context/CartContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { refreshCart } = useCart();

  const [loggedIn, setLoggedIn] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const checkLogin = async () => {
        const token = await SecureStore.getItemAsync('accessToken');
        setLoggedIn(!!token);
      };

      checkLogin();
    }, [])
  );

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');

    await refreshCart();
    setLoggedIn(false);

    Alert.alert(
      'Logged Out',
      'You have been logged out successfully.'
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.logo}>ZENVIO</Text>

      <Text style={styles.heading}>My Profile</Text>

      {loggedIn ? (
        <>
          {/* Welcome Card */}
          <View style={styles.card}>
            <Text style={styles.welcome}>
              Welcome Back!
            </Text>

            <Text style={styles.description}>
              You are logged in to your ZENVIO account.
            </Text>
          </View>

          {/* MY ORDERS */}
          <Pressable
            style={styles.menuCard}
            onPress={() => router.push('/my-orders')}
          >
            <View style={styles.menuIcon}>
              <Text style={styles.iconText}>📦</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>
                My Orders
              </Text>

              <Text style={styles.menuDescription}>
                View your complete order history and order status.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* MY ADDRESSES */}
          <Pressable
            style={styles.menuCard}
            onPress={() => router.push('/my-addresses')}
          >
            <View style={styles.menuIcon}>
              <Text style={styles.iconText}>📍</Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>
                My Addresses
              </Text>

              <Text style={styles.menuDescription}>
                Save and manage multiple delivery addresses.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* LOGOUT */}
          <Pressable
            style={styles.button}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>
              LOGOUT
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.welcome}>
              Welcome to ZENVIO
            </Text>

            <Text style={styles.description}>
              Login or create an account to manage your orders and profile.
            </Text>
          </View>

          <Pressable
            style={styles.button}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.buttonText}>
              LOGIN
            </Text>
          </Pressable>

          <Pressable
            style={styles.signupButton}
            onPress={() => router.push('/signup')}
          >
            <Text style={styles.signupButtonText}>
              CREATE ACCOUNT
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },

  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 30,
  },

  logo: {
    color: '#101C32',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 35,
  },

  heading: {
    color: '#101C32',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 15,
    marginBottom: 20,
  },

  welcome: {
    color: '#101C32',
    fontSize: 20,
    fontWeight: '800',
  },

  description: {
    color: '#777',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },

  menuCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E3E8',
    borderRadius: 15,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  menuIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#F5F6FA',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  iconText: {
    fontSize: 25,
  },

  menuContent: {
    flex: 1,
  },

  menuTitle: {
    color: '#101C32',
    fontSize: 17,
    fontWeight: '800',
  },

  menuDescription: {
    color: '#777',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  arrow: {
    color: '#B88728',
    fontSize: 30,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  button: {
    backgroundColor: '#F5C76A',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },

  buttonText: {
    color: '#101C32',
    fontWeight: '900',
    letterSpacing: 1,
  },

  signupButton: {
    borderWidth: 1.5,
    borderColor: '#101C32',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  signupButtonText: {
    color: '#101C32',
    fontWeight: '800',
  },
});
