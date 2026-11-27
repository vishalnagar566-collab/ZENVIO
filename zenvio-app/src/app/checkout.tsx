
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCart } from '@/context/CartContext';
import { API_BASE_URL } from '@/constants/api';

type SavedAddress = {
  id: number;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
};

export default function CheckoutScreen() {
  const router = useRouter();
  const { cart, clearCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressError, setAddressError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [showDemoPayment, setShowDemoPayment] = useState(false);

  const getPrice = (price: string) => {
    const parsed = Number(String(price).replace(/[₹,\s]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const grandTotal = cart.reduce((total, item) => {
    return total + getPrice(item.price) * item.quantity;
  }, 0);

  // ================= LOAD SAVED ADDRESSES =================

  const loadSavedAddresses = useCallback(async () => {
    try {
      setAddressesLoading(true);
      setAddressError('');

      const token = await SecureStore.getItemAsync('accessToken');

      if (!token) {
        setSavedAddresses([]);
        setAddressError('Login to load saved addresses. You can enter your address manually.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/addresses/`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Could not load saved addresses.');
      }

      setSavedAddresses(Array.isArray(data) ? data : []);

    } catch (error) {
      setAddressError(
        error instanceof Error
          ? error.message
          : 'Could not load saved addresses.'
      );
    } finally {
      setAddressesLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadSavedAddresses();
    }, [loadSavedAddresses])
  );

  // ================= SELECT SAVED ADDRESS =================

  const selectSavedAddress = (item: SavedAddress) => {
    setSelectedAddressId(item.id);

    setCustomerName(item.full_name);
    setPhone(item.phone);
    setAddress(`${item.address_line}, ${item.state}`);
    setCity(item.city);
    setPincode(item.pincode);
  };

  // ================= CREATE ORDER =================

  const createOrder = async (isDemoPaymentSuccessful = false) => {
    const accessToken = await SecureStore.getItemAsync('accessToken');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const orderPayload = {
      customer_name: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      total_amount: grandTotal,
      payment_method: paymentMethod,

      payment_status:
        paymentMethod === 'COD'
          ? 'Pending'
          : isDemoPaymentSuccessful
            ? 'Paid'
            : 'Pending',

      items: cart.map((item) => ({
        product_id: item.productId ?? null,
        product_name: item.name,
        size: item.size || 'Free Size',
        quantity: item.quantity,
        price: getPrice(item.price),
      })),
    };

    const response = await fetch(
      `${API_BASE_URL}/orders/create/`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data === 'object'
          ? JSON.stringify(data)
          : 'Could not create order.'
      );
    }

    return data;
  };

  // ================= CHECKOUT VALIDATION =================

  const handleContinue = async () => {
    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      Alert.alert(
        'Missing Details',
        'Please fill all delivery details.'
      );
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      Alert.alert(
        'Invalid Phone',
        'Enter a valid 10-digit mobile number.'
      );
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      Alert.alert(
        'Invalid PIN Code',
        'Enter a valid 6-digit PIN code.'
      );
      return;
    }

    if (cart.length === 0) {
      Alert.alert(
        'Empty Cart',
        'Please add a product first.'
      );
      return;
    }

    if (grandTotal <= 0) {
      Alert.alert(
        'Invalid Amount',
        'Your order total is invalid.'
      );
      return;
    }

    if (paymentMethod !== 'COD') {
      setShowDemoPayment(true);
      return;
    }

    setLoading(true);

    try {
      const data = await createOrder(false);

      await clearCart();

      Alert.alert(
        'Order Successful!',
        `Your Order ID is ${data.id}\nPayment: Cash on Delivery`,
        [
          {
            text: 'OK',
            onPress: () => router.replace('/tabs'),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Order Failed',
        error instanceof Error
          ? error.message
          : 'Could not create your order.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= DEMO PAYMENT =================

  const handleDemoPaymentSuccess = async () => {
    if (loading) return;

    setLoading(true);

    const paymentSuccessful = Math.random() < 0.95;

    if (!paymentSuccessful) {
      setLoading(false);
      setShowDemoPayment(false);

      Alert.alert(
        'Payment Failed',
        'Your demo payment was unsuccessful. No order was placed. Your cart is safe.'
      );

      return;
    }

    try {
      const data = await createOrder(true);

      await clearCart();
      setShowDemoPayment(false);

      Alert.alert(
        'Payment Successful!',
        `Your Order ID is ${data.id}\nDemo payment completed successfully.`,
        [
          {
            text: 'OK',
            onPress: () => router.replace('/tabs'),
          },
        ]
      );
    } catch (error) {
      setShowDemoPayment(false);

      Alert.alert(
        'Order Failed',
        error instanceof Error
          ? error.message
          : 'Could not create your order.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!showDemoPayment) return;

    const timer = setTimeout(() => {
      void handleDemoPaymentSuccess();
    }, 1500);

    return () => clearTimeout(timer);
  }, [showDemoPayment]);

  // ================= PAYMENT OPTIONS =================

  const renderPaymentOption = (
    value: string,
    title: string,
    description: string,
    icon: string
  ) => (
    <Pressable
      style={[
        styles.paymentOption,
        paymentMethod === value && styles.paymentSelected,
      ]}
      onPress={() => setPaymentMethod(value)}
    >
      <Text style={styles.paymentIcon}>{icon}</Text>

      <View style={{ flex: 1 }}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text style={styles.paymentDescription}>
          {description}
        </Text>
      </View>

      <Text style={styles.radio}>
        {paymentMethod === value ? '●' : '○'}
      </Text>
    </Pressable>
  );

  // ================= DEMO PAYMENT SCREEN =================

  if (showDemoPayment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ padding: 24 }}>
          <Text style={styles.logo}>ZENVIO.</Text>

          <Text style={styles.heading}>Demo Payment</Text>

          <Text style={styles.subtitle}>
            This is a simulated payment. No real money will be transferred.
          </Text>

          <Text style={styles.sectionTitle}>
            {paymentMethod === 'ONLINE'
              ? 'UPI Demo Payment'
              : 'Card Demo Payment'}
          </Text>

          <View style={styles.summaryBox}>
            <Text style={styles.totalLabel}>Amount to Pay</Text>

            <Text style={styles.totalPrice}>
              ₹{grandTotal.toLocaleString('en-IN')}
            </Text>
          </View>

          <Text style={styles.processingText}>
            {loading
              ? 'Processing Payment...'
              : 'Please wait while we process your demo payment.'}
          </Text>

          <View style={styles.continueButton}>
            <Text style={styles.continueText}>
              {loading ? 'PROCESSING...' : 'PAYMENT PROCESSING'}
            </Text>
          </View>

          <Text style={styles.demoNote}>
            Demo only • No real transaction
          </Text>

          <Pressable
            disabled={loading}
            onPress={() => setShowDemoPayment(false)}
          >
            <Text style={styles.backPayment}>
              ← Back to Checkout
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ================= CHECKOUT SCREEN =================

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>

          <Text style={styles.logo}>ZENVIO.</Text>
          <View style={{ width: 45 }} />
        </View>

        <View style={styles.content}>
          <Text style={styles.heading}>Checkout</Text>

          <Text style={styles.subtitle}>
            Complete your delivery details
          </Text>

          {/* SAVED ADDRESSES */}

          <View style={styles.savedHeader}>
            <Text style={styles.sectionTitle}>Saved Addresses</Text>

            <Pressable onPress={() => router.push('/my-addresses')}>
              <Text style={styles.manageText}>+ ADD / MANAGE</Text>
            </Pressable>
          </View>

          {addressesLoading ? (
            <ActivityIndicator
              size="small"
              color="#101B3F"
              style={{ marginVertical: 15 }}
            />
          ) : savedAddresses.length > 0 ? (
            savedAddresses.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  styles.savedAddressCard,
                  selectedAddressId === item.id && styles.savedAddressSelected,
                ]}
                onPress={() => selectSavedAddress(item)}
              >
                <View style={styles.savedAddressTop}>
                  <Text style={styles.savedAddressName}>
                    {item.full_name}
                  </Text>

                  <Text style={styles.selectText}>
                    {selectedAddressId === item.id ? '✓ SELECTED' : 'SELECT'}
                  </Text>
                </View>

                {item.is_default && (
                  <Text style={styles.defaultLabel}>DEFAULT ADDRESS</Text>
                )}

                <Text style={styles.savedAddressText}>
                  {item.phone}
                </Text>

                <Text style={styles.savedAddressText}>
                  {item.address_line}
                </Text>

                <Text style={styles.savedAddressText}>
                  {item.city}, {item.state} - {item.pincode}
                </Text>
              </Pressable>
            ))
          ) : (
            <View style={styles.noSavedAddress}>
              <Text style={styles.noSavedText}>
                No saved addresses available. You can enter your details manually.
              </Text>
            </View>
          )}

          {addressError ? (
            <Text style={styles.addressError}>{addressError}</Text>
          ) : null}

          <Text style={styles.sectionTitle}>Customer Details</Text>

          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#9298A5"
            value={customerName}
            onChangeText={setCustomerName}
          />

          <TextInput
            style={styles.input}
            placeholder="Mobile Number"
            placeholderTextColor="#9298A5"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.sectionTitle}>Delivery Address</Text>

          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="House No., Street, Area, State"
            placeholderTextColor="#9298A5"
            multiline
            value={address}
            onChangeText={setAddress}
          />

          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor="#9298A5"
            value={city}
            onChangeText={setCity}
          />

          <TextInput
            style={styles.input}
            placeholder="6-digit PIN Code"
            placeholderTextColor="#9298A5"
            keyboardType="number-pad"
            maxLength={6}
            value={pincode}
            onChangeText={setPincode}
          />

          <Text style={styles.sectionTitle}>Payment Method</Text>

          <View style={styles.paymentBox}>
            {renderPaymentOption(
              'COD',
              'Cash on Delivery',
              'Pay when your order arrives',
              '🚚'
            )}

            {renderPaymentOption(
              'ONLINE',
              'Online Payment',
              'UPI and Net Banking (Demo)',
              '📱'
            )}

            {renderPaymentOption(
              'CARD',
              'Debit / Credit Card',
              'Visa, Mastercard, RuPay (Demo)',
              '💳'
            )}
          </View>

          <Text style={styles.sectionTitle}>Order Summary</Text>

          <View style={styles.summaryBox}>
            {cart.map((item, index) => (
              <View
                key={`${item.name}-${item.size}-${index}`}
                style={styles.itemRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>
                    {item.name}
                  </Text>

                  <Text style={styles.itemSize}>
                    Size: {item.size || 'Free Size'} | Qty: {item.quantity}
                  </Text>
                </View>

                <Text style={styles.itemPrice}>
                  ₹{(
                    getPrice(item.price) * item.quantity
                  ).toLocaleString('en-IN')}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>

              <Text style={styles.totalPrice}>
                ₹{grandTotal.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <Pressable
            style={[
              styles.continueButton,
              loading && { opacity: 0.6 },
            ]}
            onPress={handleContinue}
            disabled={loading}
          >
            <Text style={styles.continueText}>
              {loading ? 'PLEASE WAIT...' : 'PLACE ORDER →'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ================= STYLES =================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    backgroundColor: '#101B3F',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  logo: {
    color: '#D9B45B',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  content: {
    padding: 20,
  },
  heading: {
    color: '#101B3F',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 15,
  },
  subtitle: {
    color: '#747B8A',
    fontSize: 14,
    marginTop: 5,
  },
  sectionTitle: {
    color: '#101B3F',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
  },
  savedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  manageText: {
    color: '#9A762E',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 12,
  },
  savedAddressCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5D9E2',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  savedAddressSelected: {
    borderColor: '#D9B45B',
    borderWidth: 2,
    backgroundColor: '#FFFDF7',
  },
  savedAddressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savedAddressName: {
    color: '#101B3F',
    fontSize: 16,
    fontWeight: '900',
    flex: 1,
  },
  selectText: {
    color: '#9A762E',
    fontWeight: '900',
    fontSize: 12,
  },
  defaultLabel: {
    color: '#9A762E',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 7,
    marginBottom: 5,
  },
  savedAddressText: {
    color: '#626A79',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 3,
  },
  noSavedAddress: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E4EA',
  },
  noSavedText: {
    color: '#747B8A',
    fontSize: 13,
    lineHeight: 20,
  },
  addressError: {
    color: '#C62828',
    fontSize: 12,
    marginTop: 7,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5D9E2',
    borderRadius: 10,
    padding: 15,
    fontSize: 15,
    color: '#101B3F',
    marginBottom: 12,
  },
  addressInput: {
    height: 90,
    textAlignVertical: 'top',
  },
  paymentBox: {
    gap: 12,
  },
  paymentOption: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5D9E2',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentSelected: {
    borderColor: '#D9B45B',
    borderWidth: 2,
    backgroundColor: '#FFFDF7',
  },
  paymentIcon: {
    fontSize: 26,
  },
  paymentTitle: {
    color: '#101B3F',
    fontWeight: 'bold',
    fontSize: 15,
  },
  paymentDescription: {
    color: '#747B8A',
    fontSize: 12,
    marginTop: 5,
  },
  radio: {
    color: '#101B3F',
    fontSize: 22,
  },
  summaryBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  itemName: {
    color: '#101B3F',
    fontWeight: 'bold',
    fontSize: 14,
  },
  itemSize: {
    color: '#747B8A',
    fontSize: 12,
    marginTop: 4,
  },
  itemPrice: {
    color: '#101B3F',
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#E1E4EA',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: '#101B3F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalPrice: {
    color: '#101B3F',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },
  continueButton: {
    backgroundColor: '#101B3F',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#D9B45B',
  },
  continueText: {
    color: '#D9B45B',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  processingText: {
    color: '#747B8A',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 25,
  },
  demoNote: {
    color: '#747B8A',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  backPayment: {
    color: '#101B3F',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 15,
  },
});
