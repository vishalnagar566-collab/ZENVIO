
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '@/constants/api';

type OrderItem = {
  id?: number;
  product_id?: number | null;
  product_name: string;
  size: string;
  quantity: number;
  price: string;
};

type ReturnExchangeRequest = {
  id: number;
  request_type: 'Return' | 'Exchange';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  created_at: string;
};

type Order = {
  id: number;
  customer_name: string;
  total_amount: string;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
  delivered_at: string | null;
  has_return_exchange_request?: boolean;
  return_exchange_request?: ReturnExchangeRequest | null;
  items: OrderItem[];
};

type MyReview = {
  id: number;
  product: number;
  rating: number;
  comment: string;
};

type ReviewInput = {
  rating: number;
  comment: string;
};

export default function MyOrdersScreen() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [myReviews, setMyReviews] = useState<Record<number, MyReview>>({});
  const [reviewInputs, setReviewInputs] = useState<Record<number, ReviewInput>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requestingOrderId, setRequestingOrderId] = useState<number | null>(null);
  const [submittingProductId, setSubmittingProductId] = useState<number | null>(null);
  const [submittedRequests, setSubmittedRequests] = useState<Record<number, boolean>>({});
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 15000);

    return () => clearInterval(timer);
  }, []);

  const loadOrders = async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');

      if (!token) {
        setOrders([]);
        setMyReviews({});
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      const [ordersResponse, reviewsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/orders/my-orders/`, {
          method: 'GET',
          headers,
        }),
        fetch(`${API_BASE_URL}/reviews/my/`, {
          method: 'GET',
          headers,
        }),
      ]);

      if (ordersResponse.status === 401) {
        setOrders([]);
        setMyReviews({});
        return;
      }

      const ordersData = await ordersResponse.json();

      if (!ordersResponse.ok) {
        throw new Error(ordersData.detail || 'Unable to load orders.');
      }

      const orderList = Array.isArray(ordersData)
        ? ordersData
        : ordersData.results || [];

      setOrders(orderList);

      if (reviewsResponse.ok) {
        const reviewsData = await reviewsResponse.json();
        const reviewList = Array.isArray(reviewsData)
          ? reviewsData
          : reviewsData.results || [];

        const reviewMap: Record<number, MyReview> = {};

        reviewList.forEach((review: MyReview) => {
          reviewMap[Number(review.product)] = review;
        });

        setMyReviews(reviewMap);
      }
    } catch (error) {
      console.log('My Orders API Error:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        await loadOrders();
        setCurrentTime(Date.now());
        setLoading(false);
      };

      void load();
    }, [])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setCurrentTime(Date.now());
    setRefreshing(false);
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const isReturnExchangeAvailable = (item: Order) => {
    if (
      item.status !== 'Delivered' ||
      !item.delivered_at ||
      item.has_return_exchange_request ||
      item.return_exchange_request ||
      submittedRequests[item.id]
    ) {
      return false;
    }

    const deliveredDate = new Date(item.delivered_at).getTime();

    if (Number.isNaN(deliveredDate)) {
      return false;
    }

    const deadline = deliveredDate + 7 * 24 * 60 * 60 * 1000;

    return currentTime >= deliveredDate && currentTime < deadline;
  };

  const submitReturnExchange = async (
    orderId: number,
    requestType: 'Return' | 'Exchange'
  ) => {
    try {
      setRequestingOrderId(orderId);

      const token = await SecureStore.getItemAsync('accessToken');

      if (!token) {
        Alert.alert('Login Required', 'Please login again.');
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/orders/return-exchange/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            order_id: orderId,
            request_type: requestType,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          'Request Failed',
          data.error || data.detail || 'Unable to submit request.'
        );
        return;
      }

      setSubmittedRequests((previous) => ({
        ...previous,
        [orderId]: true,
      }));

      Alert.alert(
        'Request Submitted',
        `${requestType} request for Order #${orderId} submitted successfully.`
      );

      await loadOrders();
    } catch (error) {
      console.log('Return Exchange Error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setRequestingOrderId(null);
    }
  };

  const confirmRequest = (
    orderId: number,
    requestType: 'Return' | 'Exchange'
  ) => {
    Alert.alert(
      `${requestType} Order`,
      `Are you sure you want to request ${requestType.toLowerCase()} for Order #${orderId}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: () => {
            void submitReturnExchange(orderId, requestType);
          },
        },
      ]
    );
  };

  const updateReviewInput = (
    productId: number,
    changes: Partial<ReviewInput>
  ) => {
    setReviewInputs((previous) => ({
      ...previous,
      [productId]: {
        rating: previous[productId]?.rating || 0,
        comment: previous[productId]?.comment || '',
        ...changes,
      },
    }));
  };

  const submitReview = async (productId: number) => {
    const review = reviewInputs[productId];

    if (!review?.rating) {
      Alert.alert('Rating Required', 'Please select 1 to 5 stars.');
      return;
    }

    if (!review.comment?.trim()) {
      Alert.alert('Review Required', 'Please write your review.');
      return;
    }

    try {
      setSubmittingProductId(productId);

      const token = await SecureStore.getItemAsync('accessToken');

      if (!token) {
        Alert.alert('Login Required', 'Please login again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/reviews/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: productId,
          rating: review.rating,
          comment: review.comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          'Review Failed',
          data.error || data.detail || 'Unable to submit review.'
        );
        return;
      }

      Alert.alert('Thank You!', 'Your review has been submitted successfully.');

      await loadOrders();
    } catch (error) {
      console.log('Review Submit Error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSubmittingProductId(null);
    }
  };

  const renderReviewSection = (product: OrderItem, order: Order) => {
    if (order.status !== 'Delivered' || !product.product_id) {
      return null;
    }

    const productId = Number(product.product_id);
    const existingReview = myReviews[productId];
    const input = reviewInputs[productId] || {
      rating: 0,
      comment: '',
    };

    if (existingReview) {
      return (
        <View style={styles.reviewSubmitted}>
          <Text style={styles.reviewSubmittedTitle}>
            Your Review Submitted
          </Text>

          <Text style={styles.reviewStars}>
            {'★'.repeat(existingReview.rating)}
            {'☆'.repeat(5 - existingReview.rating)}
          </Text>

          <Text style={styles.reviewComment}>
            {existingReview.comment}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.reviewSection}>
        <Text style={styles.reviewTitle}>Rate this product</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable
              key={star}
              onPress={() => updateReviewInput(productId, { rating: star })}
              hitSlop={8}
            >
              <Text
                style={[
                  styles.star,
                  star <= input.rating && styles.selectedStar,
                ]}
              >
                ★
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.reviewInput}
          placeholder="Write your review..."
          placeholderTextColor="#999"
          multiline
          value={input.comment}
          onChangeText={(comment) =>
            updateReviewInput(productId, { comment })
          }
        />

        <Pressable
          style={[
            styles.submitReviewButton,
            submittingProductId === productId && styles.disabledButton,
          ]}
          disabled={submittingProductId === productId}
          onPress={() => submitReview(productId)}
        >
          <Text style={styles.submitReviewText}>
            {submittingProductId === productId
              ? 'SUBMITTING...'
              : 'SUBMIT REVIEW'}
          </Text>
        </Pressable>
      </View>
    );
  };

  const getRequestStatusStyle = (status: string) => {
    switch (status) {
      case 'Approved':
        return styles.requestApproved;
      case 'Rejected':
        return styles.requestRejected;
      case 'Completed':
        return styles.requestCompleted;
      default:
        return styles.requestPending;
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>Order #{item.id}</Text>
          <Text style={styles.date}>{formatDate(item.created_at)}</Text>
        </View>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {item.return_exchange_request && (
        <View style={styles.requestStatusCard}>
          <View style={styles.requestStatusHeader}>
            <Text style={styles.requestStatusTitle}>
              {item.return_exchange_request.request_type} Request
            </Text>

            <View
              style={[
                styles.requestStatusBadge,
                getRequestStatusStyle(item.return_exchange_request.status),
              ]}
            >
              <Text style={styles.requestStatusText}>
                {item.return_exchange_request.status}
              </Text>
            </View>
          </View>

          <Text style={styles.requestDate}>
            Submitted on: {formatDate(item.return_exchange_request.created_at)}
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Order Items</Text>

      {item.items?.map((product, index) => (
        <View key={product.id ?? `${product.product_name}-${index}`}>
          <View style={styles.productRow}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.product_name}</Text>

              <Text style={styles.productDetails}>
                Size: {product.size} | Qty: {product.quantity}
              </Text>
            </View>

            <Text style={styles.productPrice}>₹{product.price}</Text>
          </View>

          {renderReviewSection(product, item)}
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Payment Method</Text>
        <Text style={styles.infoValue}>{item.payment_method}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Payment Status</Text>
        <Text style={styles.infoValue}>{item.payment_status}</Text>
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>₹{item.total_amount}</Text>
      </View>

      {isReturnExchangeAvailable(item) && (
        <View style={styles.returnSection}>
          <Text style={styles.returnTitle}>Return & Exchange</Text>

          <Text style={styles.returnInfo}>
            You can return or exchange this order within 7 days of delivery.
          </Text>

          <View style={styles.returnButtons}>
            <Pressable
              style={[
                styles.returnButton,
                requestingOrderId === item.id && styles.disabledButton,
              ]}
              disabled={requestingOrderId === item.id}
              onPress={() => confirmRequest(item.id, 'Return')}
            >
              <Text style={styles.returnButtonText}>RETURN</Text>
            </Pressable>

            <Pressable
              style={[
                styles.exchangeButton,
                requestingOrderId === item.id && styles.disabledButton,
              ]}
              disabled={requestingOrderId === item.id}
              onPress={() => confirmRequest(item.id, 'Exchange')}
            >
              <Text style={styles.exchangeButtonText}>EXCHANGE</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.heading}>My Orders</Text>

        <Text style={styles.subtitle}>Your complete order history</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#B88728" />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={{ currentTime, submittedRequests }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyTitle}>No Orders Yet</Text>
              <Text style={styles.emptyText}>
                Your new orders will appear here.
              </Text>

              <Pressable
                style={styles.shopButton}
                onPress={() => router.replace('/tabs')}
              >
                <Text style={styles.shopButtonText}>CONTINUE SHOPPING</Text>
              </Pressable>
            </View>
          }
        />
      )}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#777',
    marginTop: 12,
  },
  listContent: {
    padding: 18,
    paddingBottom: 35,
    flexGrow: 1,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E7E8EC',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    color: '#101C32',
    fontSize: 17,
    fontWeight: '900',
  },
  date: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },
  statusBadge: {
    backgroundColor: '#FFF2D6',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  statusText: {
    color: '#9B6B16',
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAEAEA',
    marginVertical: 15,
  },
  requestStatusCard: {
    backgroundColor: '#F8F5ED',
    borderRadius: 10,
    padding: 13,
    marginBottom: 16,
  },
  requestStatusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  requestStatusTitle: {
    color: '#101C32',
    fontSize: 14,
    fontWeight: '900',
  },
  requestStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
  },
  requestPending: {
    backgroundColor: '#FFF0CF',
  },
  requestApproved: {
    backgroundColor: '#DDF3E2',
  },
  requestRejected: {
    backgroundColor: '#FCE2E2',
  },
  requestCompleted: {
    backgroundColor: '#DDEBFA',
  },
  requestStatusText: {
    color: '#101C32',
    fontSize: 11,
    fontWeight: '900',
  },
  requestDate: {
    color: '#777',
    fontSize: 11,
    marginTop: 8,
  },
  sectionTitle: {
    color: '#101C32',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: '#101C32',
    fontSize: 14,
    fontWeight: '700',
  },
  productDetails: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
  },
  productPrice: {
    color: '#101C32',
    fontWeight: '700',
    marginLeft: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    color: '#777',
    fontSize: 13,
  },
  infoValue: {
    color: '#101C32',
    fontSize: 13,
    fontWeight: '700',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  totalLabel: {
    color: '#101C32',
    fontSize: 15,
    fontWeight: '800',
  },
  totalAmount: {
    color: '#B88728',
    fontSize: 19,
    fontWeight: '900',
  },
  returnSection: {
    marginTop: 18,
    padding: 14,
    backgroundColor: '#F8F5ED',
    borderRadius: 12,
  },
  returnTitle: {
    color: '#101C32',
    fontSize: 15,
    fontWeight: '900',
  },
  returnInfo: {
    color: '#777',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  returnButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 13,
  },
  returnButton: {
    flex: 1,
    backgroundColor: '#101C32',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  exchangeButton: {
    flex: 1,
    backgroundColor: '#F5C76A',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  returnButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  exchangeButtonText: {
    color: '#101C32',
    fontWeight: '900',
    fontSize: 12,
  },
  reviewSection: {
    backgroundColor: '#F8F5ED',
    padding: 13,
    borderRadius: 10,
    marginBottom: 14,
  },
  reviewTitle: {
    color: '#101C32',
    fontSize: 14,
    fontWeight: '900',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 10,
  },
  star: {
    color: '#C9C9C9',
    fontSize: 30,
  },
  selectedStar: {
    color: '#E5A928',
  },
  reviewInput: {
    minHeight: 85,
    borderWidth: 1,
    borderColor: '#E1D9C9',
    borderRadius: 8,
    padding: 11,
    color: '#101C32',
    backgroundColor: '#FFFFFF',
    textAlignVertical: 'top',
  },
  submitReviewButton: {
    backgroundColor: '#101C32',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitReviewText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  reviewSubmitted: {
    backgroundColor: '#F2F7F1',
    padding: 12,
    borderRadius: 9,
    marginBottom: 14,
  },
  reviewSubmittedTitle: {
    color: '#315D36',
    fontSize: 13,
    fontWeight: '900',
  },
  reviewStars: {
    color: '#E5A928',
    fontSize: 22,
    marginTop: 5,
  },
  reviewComment: {
    color: '#555',
    fontSize: 13,
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.5,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    marginTop: 35,
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 45,
  },
  emptyTitle: {
    color: '#101C32',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
  },
  emptyText: {
    color: '#777',
    marginTop: 8,
    textAlign: 'center',
  },
  shopButton: {
    backgroundColor: '#F5C76A',
    padding: 15,
    borderRadius: 10,
    marginTop: 22,
    width: '100%',
    alignItems: 'center',
  },
  shopButtonText: {
    color: '#101C32',
    fontWeight: '900',
  },
});
