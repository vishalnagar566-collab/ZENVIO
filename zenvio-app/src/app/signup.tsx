
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { API_BASE_URL } from '@/constants/api';

export default function SignupScreen() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing Details', 'Please fill all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Error', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/accounts/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          phone_number: phone.trim(),
          password,
          password2: confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Object.values(data).flat().join('\n');
        Alert.alert('Signup Failed', message || 'Please check your details.');
        return;
      }

      Alert.alert(
        'Account Created',
        'Your ZENVIO account is ready. Please login.',
        [
          {
            text: 'Login Now',
            onPress: () => router.replace('/login'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Connection Error', 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>ZENVIO</Text>
      <Text style={styles.heading}>Create Account</Text>
      <Text style={styles.subtitle}>Join ZENVIO today</Text>

      <Text style={styles.label}>Username *</Text>
      <TextInput
        style={styles.input}
        placeholder="Choose username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Email *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Phone Number</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter phone number"
        placeholderTextColor="#888"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={15}
      />

      <Text style={styles.label}>Password *</Text>
      <TextInput
        style={styles.input}
        placeholder="Create password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text style={styles.label}>Confirm Password *</Text>
      <TextInput
        style={styles.input}
        placeholder="Confirm password"
        placeholderTextColor="#888"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      <Pressable
        style={styles.signupButton}
        onPress={handleSignup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#101C32" />
        ) : (
          <Text style={styles.signupButtonText}>CREATE ACCOUNT</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.replace('/login')}>
        <Text style={styles.loginText}>
          Already have an account? <Text style={styles.gold}>Login</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F5F6FA',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 35,
  },
  logo: {
    color: '#101C32',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 30,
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
    marginBottom: 20,
  },
  label: {
    color: '#101C32',
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 14,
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
  signupButton: {
    backgroundColor: '#F5C76A',
    borderRadius: 12,
    padding: 17,
    alignItems: 'center',
    marginTop: 28,
  },
  signupButtonText: {
    color: '#101C32',
    fontWeight: '900',
    letterSpacing: 1,
  },
  loginText: {
    textAlign: 'center',
    color: '#555',
    marginTop: 25,
  },
  gold: {
    color: '#B88728',
    fontWeight: '800',
  },
});
