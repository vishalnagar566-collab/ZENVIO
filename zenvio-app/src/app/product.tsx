
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { useCart } from '@/context/CartContext';
import { API_BASE_URL } from '@/constants/api';

type ProductReview = {
  id: number;
  product: number;
  customer_name: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
};

export default function ProductScreen() {
  const router = useRouter();
  const { addToCart } = useCart();

  const {
    productId,
    name,
    price,
    oldPrice,
    image,
    tag,
    description,
    sizes,
  } = useLocalSearchParams<{
    productId?: string | string[];
    name?: string | string[];
    price?: string | string[];
    oldPrice?: string | string[];
    image?: string | string[];
    tag?: string | string[];
    description?: string | string[];
    sizes?: string | string[];
  }>();

  const getParam = (value?: string | string[]) =>
    Array.isArray(value) ? value[0] : value;

  const actualProductId = getParam(productId);
  const productName = getParam(name);
  const productPrice = getParam(price);
  const productOldPrice = getParam(oldPrice);
  const productImage = getParam(image);
  const productTag = getParam(tag);
  const productDescription = getParam(description);
  const productSizes = getParam(sizes);

  const availableSizes = (() => {
    if (!productSizes) {
      return ['S', 'M', 'L', 'XL'];
    }

    try {
      const parsed = JSON.parse(productSizes);

      if (Array.isArray(parsed)) {
        return parsed.map((size) => String(size).trim()).filter(Boolean);
      }
    } catch {
      // Normal comma-separated sizes
    }

    return productSizes
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((size) => size.replace(/['"]/g, '').trim())
      .filter(Boolean);
  })();

  const [selectedSize, setSelectedSize] = useState('');
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');

  const fetchReviews = useCallback(async () => {
    if (!actualProductId || Number.isNaN(Number(actualProductId))) {
      setReviewsLoading(false);
      setReviewsError('Product ID is missing.');
      return;
    }

    try {
      setReviewsLoading(true);
      setReviewsError('');

      const response = await fetch(
        `${API_BASE_URL}/products/${actualProductId}/reviews/`
      );

      if (!response.ok) {
        throw new Error('Unable to load reviews.');
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        setReviews(data);
      } else if (Array.isArray(data.results)) {
        setReviews(data.results);
      } else {
        setReviews([]);
      }
    } catch (error) {
      console.log('Fetch Reviews Error:', error);
      setReviewsError('Could not load reviews. Please try again.');
    } finally {
      setReviewsLoading(false);
    }
  }, [actualProductId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0;

  const handleAddToCart = async () => {
    if (!selectedSize) {
      Alert.alert('Select Size', 'Please select a size first.');
      return;
    }

    if (!actualProductId || Number.isNaN(Number(actualProductId))) {
      Alert.alert('Error', 'Product ID is missing. Please reopen the product.');
      return;
    }

    try {
      const success = await addToCart({
        productId: Number(actualProductId),
        name: productName || 'Product',
        price: productPrice || '',
        oldPrice: productOldPrice || '',
        image: productImage || '',
        size: selectedSize,
      });

      if (success) {
        Alert.alert('Success', 'Product added to cart!', [
          {
            text: 'Go to Cart',
            onPress: () => router.push('/cart' as any),
          },
          {
            text: 'Continue Shopping',
            style: 'cancel',
          },
        ]);
      } else {
        Alert.alert(
          'Error',
          'Product could not be added to cart. Please try again.'
        );
      }
    } catch (error) {
      console.log('Product Add To Cart Error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const renderStars = (rating: number) => {
    const roundedRating = Math.round(rating);

    return (
      <Text style={styles.stars}>
        {'★'.repeat(roundedRating)}
        {'☆'.repeat(5 - roundedRating)}
      </Text>
    );
  };

  const formatReviewDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return '';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ExpoStatusBar style="light" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>

        <Text style={styles.headerTitle}>ZENVIO</Text>

        <Pressable onPress={() => router.push('/cart' as any)}>
          <Text style={styles.cartText}>Cart</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {productImage ? (
          <Image
            source={{ uri: productImage }}
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>No Image Available</Text>
          </View>
        )}

        <View style={styles.details}>
          {productTag ? <Text style={styles.tag}>{productTag}</Text> : null}

          <Text style={styles.productName}>
            {productName || 'Product'}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{productPrice || ''}</Text>

            {productOldPrice ? (
              <Text style={styles.oldPrice}>{productOldPrice}</Text>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>Description</Text>

          <Text style={styles.description}>
            {productDescription || 'Premium quality product from ZENVIO.'}
          </Text>

          <Text style={styles.sectionTitle}>Select Size</Text>

          <View style={styles.sizeContainer}>
            {availableSizes.map((size: string) => (
              <Pressable
                key={size}
                style={[
                  styles.sizeButton,
                  selectedSize === size && styles.selectedSize,
                ]}
                onPress={() => setSelectedSize(size)}
              >
                <Text
                  style={[
                    styles.sizeText,
                    selectedSize === size && styles.selectedSizeText,
                  ]}
                >
                  {size}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.addButton} onPress={handleAddToCart}>
            <Text style={styles.addButtonText}>ADD TO CART</Text>
          </Pressable>

          {/* Customer Reviews */}
          <View style={styles.reviewSection}>
            <Text style={styles.sectionTitle}>Customer Reviews</Text>

            {reviewsLoading ? (
              <ActivityIndicator
                size="large"
                color="#D6B46A"
                style={styles.loader}
              />
            ) : reviewsError ? (
              <View style={styles.emptyReviews}>
                <Text style={styles.emptyReviewText}>{reviewsError}</Text>

                <Pressable onPress={fetchReviews}>
                  <Text style={styles.retryText}>Try Again</Text>
                </Pressable>
              </View>
            ) : reviews.length === 0 ? (
              <View style={styles.emptyReviews}>
                <Text style={styles.emptyReviewText}>
                  No reviews yet.
                </Text>

                <Text style={styles.emptyReviewSubtext}>
                  Be the first customer to review this product!
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.ratingSummary}>
                  <Text style={styles.averageRating}>
                    {averageRating.toFixed(1)}
                  </Text>

                  <View>
                    {renderStars(averageRating)}

                    <Text style={styles.reviewCount}>
                      Based on {reviews.length}{' '}
                      {reviews.length === 1 ? 'review' : 'reviews'}
                    </Text>
                  </View>
                </View>

                {reviews.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewTopRow}>
                      <Text style={styles.customerName}>
                        {review.customer_name}
                      </Text>

                      {renderStars(review.rating)}
                    </View>

                    {review.verified_purchase ? (
                      <Text style={styles.verifiedPurchase}>
                        ✓ Verified Purchase
                      </Text>
                    ) : null}

                    <Text style={styles.reviewComment}>
                      {review.comment}
                    </Text>

                    <Text style={styles.reviewDate}>
                      {formatReviewDate(review.created_at)}
                    </Text>
                  </View>
                ))}
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071426',
  },
  header: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#071426',
  },
  backText: {
    color: '#D6B46A',
    fontSize: 17,
  },
  headerTitle: {
    color: '#D6B46A',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  cartText: {
    color: '#D6B46A',
    fontSize: 16,
  },
  productImage: {
    width: '100%',
    height: 390,
    backgroundColor: '#13243A',
  },
  imagePlaceholder: {
    width: '100%',
    height: 390,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#13243A',
  },
  placeholderText: {
    color: '#FFFFFF',
  },
  details: {
    padding: 20,
  },
  tag: {
    color: '#D6B46A',
    fontSize: 13,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  productName: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  price: {
    color: '#D6B46A',
    fontSize: 23,
    fontWeight: 'bold',
  },
  oldPrice: {
    color: '#8B98A8',
    fontSize: 16,
    textDecorationLine: 'line-through',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
  },
  description: {
    color: '#B8C2CF',
    fontSize: 14,
    lineHeight: 22,
  },
  sizeContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  sizeButton: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: '#526174',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedSize: {
    backgroundColor: '#D6B46A',
    borderColor: '#D6B46A',
  },
  sizeText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  selectedSizeText: {
    color: '#071426',
    fontWeight: 'bold',
  },
  addButton: {
    height: 54,
    backgroundColor: '#D6B46A',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    marginBottom: 25,
  },
  addButtonText: {
    color: '#071426',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  reviewSection: {
    marginTop: 5,
    marginBottom: 30,
  },
  loader: {
    marginVertical: 25,
  },
  emptyReviews: {
    backgroundColor: '#13243A',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
  },
  emptyReviewText: {
    color: '#FFFFFF',
    fontSize: 15,
    textAlign: 'center',
  },
  emptyReviewSubtext: {
    color: '#8B98A8',
    fontSize: 13,
    marginTop: 7,
    textAlign: 'center',
  },
  retryText: {
    color: '#D6B46A',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12,
  },
  ratingSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13243A',
    borderRadius: 10,
    padding: 18,
    gap: 15,
    marginBottom: 15,
  },
  averageRating: {
    color: '#D6B46A',
    fontSize: 38,
    fontWeight: 'bold',
  },
  stars: {
    color: '#D6B46A',
    fontSize: 16,
    letterSpacing: 2,
  },
  reviewCount: {
    color: '#8B98A8',
    fontSize: 12,
    marginTop: 5,
  },
  reviewCard: {
    backgroundColor: '#13243A',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
  },
  reviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  customerName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
  },
  verifiedPurchase: {
    color: '#7ED6A5',
    fontSize: 12,
    marginTop: 8,
  },
  reviewComment: {
    color: '#B8C2CF',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  reviewDate: {
    color: '#8B98A8',
    fontSize: 11,
    marginTop: 10,
    textAlign: 'right',
  },
});
