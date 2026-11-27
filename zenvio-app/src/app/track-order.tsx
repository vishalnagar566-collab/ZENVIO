
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '@/constants/api';

type OrderData = {
  id: number;
  customer_name: string;
  total_amount: string;
  status: string;
  created_at: string;
  payment_method?: string;
  payment_status?: string;
  items: {
    product_name: string;
    size: string;
    quantity: number;
    price: string;
  }[];
};

const getPaymentMethodLabel = (method?: string) => {
  switch (method) {
    case 'COD':
      return 'Cash on Delivery';
    case 'ONLINE':
      return 'Online Payment (UPI / Net Banking)';
    case 'CARD':
      return 'Debit / Credit Card';
    default:
      return method || 'Not Available';
  }
};

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Refresh cancellation eligibility every 15 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 15000);

    return () => clearInterval(timer);
  }, []);

  const canCancel =
    order !== null &&
    ['Pending', 'Confirmed'].includes(order.status) &&
    !Number.isNaN(new Date(order.created_at).getTime()) &&
    currentTime >= new Date(order.created_at).getTime() &&
    currentTime <
      new Date(order.created_at).getTime() +
        24 * 60 * 60 * 1000;

  const trackOrder = async () => {
    if (!orderId.trim()) {
      setError('Please enter your Order ID');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/orders/track/${orderId.trim()}/`
      );

      if (!response.ok) {
        throw new Error(
          'Order not found. Please check your Order ID.'
        );
      }

      const data = await response.json();
      setOrder(data);
      setCurrentTime(Date.now());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = () => {
    if (!order || !canCancel) return;

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel Order',
          style: 'destructive',
          onPress: confirmCancel,
        },
      ]
    );
  };

  const confirmCancel = async () => {
    if (!order || !canCancel) return;

    setCancelLoading(true);
    setError('');

    try {
      const accessToken =
        await SecureStore.getItemAsync('accessToken');

      if (!accessToken) {
        throw new Error(
          'Please login to cancel your order.'
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/orders/cancel/${order.id}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Unable to cancel this order.'
        );
      }

      setOrder({
        ...order,
        status: 'Cancelled',
      });

      Alert.alert(
        'Order Cancelled',
        'Your order has been cancelled successfully.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong'
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const paymentStatus = order?.payment_status || 'Pending';

  const paymentStatusStyle =
    paymentStatus === 'Paid'
      ? styles.paymentStatusPaid
      : paymentStatus === 'Failed'
        ? styles.paymentStatusFailed
        : styles.paymentStatusPending;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Track Your Order</Text>

        <Text style={styles.subtitle}>
          Enter your Order ID to check delivery status
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter Order ID"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={orderId}
          onChangeText={setOrderId}
        />

        <Pressable
          style={styles.button}
          onPress={trackOrder}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            Track Order
          </Text>
        </Pressable>

        {loading && (
          <ActivityIndicator size="large" color="#D4AF37" />
        )}

        {!!error && (
          <Text style={styles.error}>{error}</Text>
        )}

        {order && (
          <View style={styles.card}>
            <Text style={styles.orderTitle}>
              Order #{order.id}
            </Text>

            <Text style={styles.detail}>
              Customer: {order.customer_name}
            </Text>

            <Text style={styles.statusLabel}>
              Order Status
            </Text>

            {order.status === 'Cancelled' && (
              <View style={styles.cancelledBox}>
                <Text style={styles.cancelledText}>
                  ✕ Order Cancelled
                </Text>
              </View>
            )}

            <View style={styles.timeline}>
              {['Pending', 'Confirmed', 'Shipped', 'Delivered'].map(
                (step, index) => {
                  const statusSteps = [
                    'Pending',
                    'Confirmed',
                    'Shipped',
                    'Delivered',
                  ];

                  const currentIndex = statusSteps.indexOf(
                    order.status
                  );

                  const completed = index <= currentIndex;

                  return (
                    <View key={step} style={styles.timelineItem}>
                      <View
                        style={[
                          styles.timelineDot,
                          completed && styles.timelineDotActive,
                        ]}
                      >
                        <Text style={styles.timelineCheck}>
                          {completed ? '✓' : ''}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.timelineText,
                          completed && styles.timelineTextActive,
                        ]}
                      >
                        {step}
                      </Text>
                    </View>
                  );
                }
              )}
            </View>

            {canCancel && (
              <View style={styles.cancelSection}>
                <Text style={styles.cancelInfo}>
                  You can cancel this order within 24 hours of placing it.
                </Text>

                <Pressable
                  style={styles.cancelButton}
                  onPress={cancelOrder}
                  disabled={cancelLoading}
                >
                  {cancelLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.cancelButtonText}>
                      Cancel Order
                    </Text>
                  )}
                </Pressable>
              </View>
            )}

            {order.status !== 'Cancelled' && !canCancel && (
              <Text style={styles.expiredText}>
                Cancellation period of 24 hours has expired or this order cannot be cancelled.
              </Text>
            )}

            {/* PAYMENT DETAILS */}
            <Text style={styles.sectionTitle}>
              Payment Details
            </Text>

            <View style={styles.paymentBox}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>
                  Payment Method
                </Text>

                <Text style={styles.paymentValue}>
                  {getPaymentMethodLabel(order.payment_method)}
                </Text>
              </View>

              <View style={styles.paymentDivider} />

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>
                  Payment Status
                </Text>

                <Text style={[styles.paymentStatus, paymentStatusStyle]}>
                  {paymentStatus === 'Paid'
                    ? '✓ Paid'
                    : paymentStatus === 'Failed'
                      ? '✕ Failed'
                      : 'Pending'}
                </Text>
              </View>

              {order.payment_method === 'COD' &&
                paymentStatus === 'Pending' && (
                  <Text style={styles.paymentNote}>
                    Please pay when your order is delivered.
                  </Text>
                )}

              {order.payment_method !== 'COD' &&
                paymentStatus === 'Pending' && (
                  <Text style={styles.paymentNote}>
                    Waiting for payment confirmation.
                  </Text>
                )}
            </View>

            <Text style={styles.sectionTitle}>
              Order Items
            </Text>

            {order.items.map((item, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemName}>
                  {item.product_name}
                </Text>

                <Text style={styles.detail}>
                  Size: {item.size} | Qty: {item.quantity}
                </Text>

                <Text style={styles.price}>
                  ₹{item.price}
                </Text>
              </View>
            ))}

            <Text style={styles.total}>
              Total Amount: ₹{order.total_amount}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080F20',
  },

  content: {
    padding: 20,
  },

  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20,
  },

  subtitle: {
    color: '#AAAAAA',
    marginTop: 8,
    marginBottom: 25,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    color: '#111111',
    fontSize: 16,
    marginBottom: 15,
  },

  button: {
    backgroundColor: '#D4AF37',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },

  buttonText: {
    color: '#080F20',
    fontWeight: 'bold',
    fontSize: 16,
  },

  error: {
    color: '#FF6B6B',
    marginTop: 10,
  },

  card: {
    backgroundColor: '#15213A',
    borderRadius: 14,
    padding: 18,
    marginTop: 15,
  },

  orderTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  detail: {
    color: '#CCCCCC',
    marginBottom: 8,
  },

  statusLabel: {
    color: '#AAAAAA',
    marginTop: 15,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 10,
  },

  paymentBox: {
    backgroundColor: '#202D42',
    borderRadius: 12,
    padding: 15,
    marginTop: 5,
  },

  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },

  paymentLabel: {
    color: '#AAAAAA',
    fontSize: 14,
    flex: 1,
  },

  paymentValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'right',
  },

  paymentStatus: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  paymentStatusPaid: {
    color: '#4ADE80',
  },

  paymentStatusPending: {
    color: '#FACC15',
  },

  paymentStatusFailed: {
    color: '#FF6B6B',
  },

  paymentDivider: {
    height: 1,
    backgroundColor: '#34415A',
    marginVertical: 8,
  },

  paymentNote: {
    color: '#D4AF37',
    fontSize: 12,
    marginTop: 12,
    lineHeight: 18,
  },

  item: {
    borderBottomWidth: 1,
    borderBottomColor: '#34415A',
    paddingVertical: 12,
  },

  itemName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  price: {
    color: '#D4AF37',
    marginTop: 5,
  },

  total: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
  },

  timeline: {
    marginTop: 25,
    marginBottom: 15,
  },

  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },

  timelineDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#667085',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  timelineDotActive: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },

  timelineCheck: {
    color: '#080F20',
    fontWeight: 'bold',
    fontSize: 17,
  },

  timelineText: {
    color: '#888888',
    fontSize: 16,
  },

  timelineTextActive: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },

  cancelledBox: {
    backgroundColor: '#3A1820',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#FF4D4D',
  },

  cancelledText: {
    color: '#FF4D4D',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  cancelSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#202D42',
    borderRadius: 12,
  },

  cancelInfo: {
    color: '#D4AF37',
    fontSize: 14,
    marginBottom: 15,
    textAlign: 'center',
  },

  cancelButton: {
    backgroundColor: '#D93636',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },

  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  expiredText: {
    color: '#FF7777',
    marginTop: 15,
    textAlign: 'center',
  },
});
