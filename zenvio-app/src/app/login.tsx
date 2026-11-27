import * as SecureStore from 'expo-secure-store';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { API_BASE_URL } from '@/constants/api';
import { useCart } from '@/context/CartContext';

export default function LoginScreen() {
  const router = useRouter();
  const { refreshCart } = useCart();
  const { clearCart } = useCart();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Missing Details', 'Please enter username and password.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/accounts/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Login Failed', 'Invalid username or password.');
        return;
      }

      await SecureStore.setItemAsync('accessToken', data.access);
      await SecureStore.setItemAsync('refreshToken', data.refresh);

      await refreshCart();

Alert.alert('Success', 'Login successful!');
router.replace('/tabs');
      router.replace('/tabs');
    } catch (error) {
      Alert.alert('Connection Error', 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>ZENVIO</Text>
      <Text style={styles.heading}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to your account</Text>

      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={styles.loginButton}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#101C32" />
        ) : (
          <Text style={styles.loginText}>LOGIN</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.push('/signup')}>
        <Text style={styles.signupText}>
          Don't have an account? <Text style={styles.gold}>Sign Up</Text>
        </Text>
      </Pressable>

      <Pressable onPress={() => {
        clearCart();
        router.replace('/tabs');
      }}>
        <Text style={styles.guestText}>Continue as Guest</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logo: {
    color: '#101C32',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 35,
  },
  heading: {
    color: '#101C32',
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: '#777',
    fontSize: 15,
    marginTop: 8,
    marginBottom: 30,
  },
  label: {
    color: '#101C32',
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E3E8',
    borderRadius: 12,
    padding: 15,
    color: '#101C32',
    fontSize: 15,
  },
  loginButton: {
    backgroundColor: '#F5C76A',
    borderRadius: 12,
    padding: 17,
    alignItems: 'center',
    marginTop: 30,
  },
  loginText: {
    color: '#101C32',
    fontWeight: '900',
    letterSpacing: 1,
  },
  signupText: {
    textAlign: 'center',
    color: '#555',
    marginTop: 25,
  },
  gold: {
    color: '#B88728',
    fontWeight: '800',
  },
  guestText: {
    textAlign: 'center',
    color: '#101C32',
    fontWeight: '700',
    marginTop: 25,
  },
});
