
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { API_BASE_URL } from '@/constants/api';

type Address = {
  id: number;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
};

export default function MyAddressesScreen() {
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  const getToken = async () => {
    return await SecureStore.getItemAsync('accessToken');
  };

  const loadAddresses = async () => {
    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        Alert.alert('Login Required', 'Please login first.');
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/addresses/`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Could not load addresses.');
      }

      setAddresses(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setAddressLine('');
    setCity('');
    setState('');
    setPincode('');
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (item: Address) => {
    setEditingId(item.id);
    setFullName(item.full_name);
    setPhone(item.phone);
    setAddressLine(item.address_line);
    setCity(item.city);
    setState(item.state);
    setPincode(item.pincode);
    setShowForm(true);
  };

  const saveAddress = async () => {
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !addressLine.trim() ||
      !city.trim() ||
      !state.trim() ||
      !pincode.trim()
    ) {
      Alert.alert('Missing Details', 'Please fill all address fields.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      Alert.alert('Invalid Phone', 'Enter a valid 10-digit mobile number.');
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      Alert.alert('Invalid Pincode', 'Enter a valid 6-digit pincode.');
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        Alert.alert('Login Required', 'Please login first.');
        return;
      }

      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        address_line: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
      };

      const url = editingId
        ? `${API_BASE_URL}/addresses/${editingId}/`
        : `${API_BASE_URL}/addresses/`;

      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          JSON.stringify(data) || 'Could not save address.'
        );
      }

      Alert.alert(
        'Success',
        editingId ? 'Address updated successfully.' : 'Address added successfully.'
      );

      resetForm();
      loadAddresses();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = (id: number) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await getToken();

              const response = await fetch(
                `${API_BASE_URL}/addresses/${id}/`,
                {
                  method: 'DELETE',
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              if (!response.ok) {
                throw new Error('Could not delete address.');
              }

              setAddresses(previous =>
                previous.filter(item => item.id !== id)
              );

              Alert.alert('Deleted', 'Address deleted successfully.');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Delete failed.');
            }
          },
        },
      ]
    );
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    keyboardType: 'default' | 'phone-pad' | 'numeric' = 'default'
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        placeholderTextColor="#999999"
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.heading}>My Addresses</Text>
        <Text style={styles.subtitle}>
          Manage your delivery addresses
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!showForm && (
          <Pressable style={styles.addButton} onPress={openAddForm}>
            <Text style={styles.addButtonText}>+ ADD NEW ADDRESS</Text>
          </Pressable>
        )}

        {showForm && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Address' : 'Add New Address'}
            </Text>

            {renderInput('Full Name', fullName, setFullName, 'Enter full name')}
            {renderInput('Phone Number', phone, setPhone, '10 digit mobile number', 'phone-pad')}
            {renderInput('Address', addressLine, setAddressLine, 'House no, street, area')}
            {renderInput('City', city, setCity, 'Enter city')}
            {renderInput('State', state, setState, 'Enter state')}
            {renderInput('Pincode', pincode, setPincode, '6 digit pincode', 'numeric')}

            <Pressable
              style={styles.saveButton}
              onPress={saveAddress}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? 'SAVING...' : 'SAVE ADDRESS'}
              </Text>
            </Pressable>

            <Pressable style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Saved Addresses</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#101C32" />
        ) : addresses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.emptyTitle}>No Addresses Yet</Text>
            <Text style={styles.emptyText}>
              Add your first delivery address.
            </Text>
          </View>
        ) : (
          addresses.map(item => (
            <View key={item.id} style={styles.addressCard}>
              <Text style={styles.name}>{item.full_name}</Text>
              <Text style={styles.phone}>{item.phone}</Text>
              <Text style={styles.addressText}>
                {item.address_line}
              </Text>
              <Text style={styles.addressText}>
                {item.city}, {item.state} - {item.pincode}
              </Text>

              <View style={styles.actions}>
                <Pressable
                  style={styles.editButton}
                  onPress={() => openEditForm(item)}
                >
                  <Text style={styles.editText}>EDIT</Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => deleteAddress(item.id)}
                >
                  <Text style={styles.deleteText}>DELETE</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    backgroundColor: '#101C32',
    padding: 22,
    paddingTop: 15,
  },
  back: {
    color: '#F5C76A',
    fontSize: 16,
    marginBottom: 20,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
  },
  subtitle: {
    color: '#D0D4DC',
    marginTop: 7,
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  addButton: {
    backgroundColor: '#F5C76A',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 22,
  },
  addButtonText: {
    color: '#101C32',
    fontWeight: '900',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25,
  },
  formTitle: {
    color: '#101C32',
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    color: '#101C32',
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F5F6FA',
    borderWidth: 1,
    borderColor: '#E0E3EA',
    borderRadius: 9,
    padding: 13,
    color: '#101C32',
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: '#101C32',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#F5C76A',
    fontWeight: '900',
  },
  cancelButton: {
    padding: 13,
    alignItems: 'center',
  },
  cancelText: {
    color: '#777777',
    fontWeight: '800',
  },
  sectionTitle: {
    color: '#101C32',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 15,
  },
  addressCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 13,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E6E8ED',
  },
  name: {
    color: '#101C32',
    fontSize: 18,
    fontWeight: '900',
  },
  phone: {
    color: '#777777',
    marginTop: 5,
    marginBottom: 10,
  },
  addressText: {
    color: '#444444',
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 17,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#101C32',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editText: {
    color: '#F5C76A',
    fontWeight: '900',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FCE8E8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteText: {
    color: '#C62828',
    fontWeight: '900',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
  icon: {
    fontSize: 45,
  },
  emptyTitle: {
    color: '#101C32',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
  },
  emptyText: {
    color: '#777777',
    marginTop: 8,
  },
});

