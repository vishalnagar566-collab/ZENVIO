
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCart } from '@/context/CartContext';
import { API_BASE_URL } from '@/constants/api';

const products = [
  {
    productId: 1,
    name: 'Premium Running Shoes',
    price: '₹1,999',
    oldPrice: '₹2,499',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    tag: 'BESTSELLER',
    description: 'Comfortable stylish sneakers',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'],
  },
  {
    productId: 2,
    name: 'Premium Casual Shirt',
    price: '₹999',
    oldPrice: '₹1,499',
    image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800',
    tag: 'TRENDING',
    description: 'Stylish casual shirt for men',
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
  },
  {
    productId: 3,
    name: 'Premium Watches',
    price: '₹1,199',
    oldPrice: '₹1,599',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    tag: 'POPULAR',
    description: 'Stylish wear looks premium',
    sizes: ['Free Size'],
  },
  {
    productId: 4,
    name: 'Premium Wireless Headphones',
    price: '₹2,499',
    oldPrice: '₹2,999',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    tag: 'POPULAR',
    description: 'High quality wireless headphones',
    sizes: ['Standard'],
  },
  {
    productId: 5,
    name: 'Premium Table Lamp',
    price: '₹1,499',
    oldPrice: '₹1,999',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800',
    tag: 'NEW',
    description: 'Modern decorative table lamp for home',
    sizes: ['Free Size'],
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { addToCart } = useCart();

  const [categories, setCategories] = useState<any[]>([]);

  const [productRatings, setProductRatings] = useState<
    Record<number, { average_rating: number; review_count: number }>
  >({});

  // Categories API
  useEffect(() => {
    fetch(`${API_BASE_URL}/categories/`)
      .then((response) => {
        console.log('Category Status:', response.status);
        return response.json();
      })
      .then((data) => {
        const icons: Record<string, string> = {
          fashion: '👕',
          shoes: '👟',
          gadgets: '🎧',
          watches: '⌚',
          home: '🏠',
        };

        setCategories(
          data.map((item: any) => ({
            name: item.name,
            icon: icons[item.name.toLowerCase()] || '🛍️',
          }))
        );
      })
      .catch((error) => {
        console.log('Category API Error:', error);
      });
  }, []);

  // Product Ratings API
  useEffect(() => {
    fetch(`${API_BASE_URL}/products/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to fetch product ratings');
        }
        return response.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.results || [];

        const ratings: Record<
          number,
          { average_rating: number; review_count: number }
        > = {};

        list.forEach((item: any) => {
          ratings[item.id] = {
            average_rating: Number(item.average_rating) || 0,
            review_count: Number(item.review_count) || 0,
          };
        });

        setProductRatings(ratings);
      })
      .catch((error) => {
        console.log('Product Ratings API Error:', error);
      });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>ZENVIO.</Text>
            <Text style={styles.tagline}>SHOP SMART. LIVE BETTER.</Text>
          </View>

          <Pressable onPress={() => Alert.alert('Cart', 'Your cart is empty')}>
            <Text style={styles.cart}>🛒</Text>
          </Pressable>
        </View>

        {/* Track Order Button */}
        <Pressable
          style={styles.trackOrder}
          onPress={() => router.push('/track-order' as any)}
        >
          <Text style={styles.trackOrderText}>📦 Track Your Order</Text>
          <Text style={styles.trackOrderArrow}>→</Text>
        </Pressable>

        {/* Search */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            placeholder="Search your favourite products"
            placeholderTextColor="#8792A5"
            style={styles.searchInput}
          />

          <Text style={styles.filter}>☷</Text>
        </View>

        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerLabel}>EXCLUSIVE COLLECTION</Text>
            <Text style={styles.bannerTitle}>STYLE THAT</Text>
            <Text style={styles.bannerTitle}>SPEAKS.</Text>
            <Text style={styles.bannerOffer}>UP TO 40% OFF</Text>

            <Pressable
              style={styles.shopButton}
              onPress={() => Alert.alert('ZENVIO', 'Explore our collection!')}
            >
              <Text style={styles.shopButtonText}>SHOP NOW →</Text>
            </Pressable>
          </View>

          <Text style={styles.bannerEmoji}>🛍️</Text>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.seeAll}>See all →</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((item) => (
            <Pressable
              key={item.name}
              style={styles.category}
              onPress={() =>
                router.push({
                  pathname: '/category' as any,
                  params: { name: item.name },
                })
              }
            >
              <View style={styles.categoryIcon}>
                <Text style={styles.categoryEmoji}>{item.icon}</Text>
              </View>

              <Text style={styles.categoryName}>{item.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Products */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            <Text style={styles.sectionSubtitle}>Handpicked for you</Text>
          </View>

          <Text style={styles.seeAll}>View all →</Text>
        </View>

        <View style={styles.productGrid}>
          {products.map((item) => {
            const averageRating =
              productRatings[item.productId]?.average_rating || 0;

            const reviewCount =
              productRatings[item.productId]?.review_count || 0;

            const roundedRating = Math.max(
              0,
              Math.min(5, Math.round(averageRating))
            );

            return (
              <Pressable
                key={item.name}
                style={styles.productCard}
                onPress={() =>
                  router.push({
                    pathname: '/product',
                    params: {
                      productId: String(item.productId),
                      name: item.name,
                      price: item.price,
                      oldPrice: item.oldPrice,
                      image: item.image,
                      tag: item.tag,
                      description: item.description,
                      sizes: JSON.stringify(item.sizes),
                    },
                  })
                }
              >
                <View style={styles.productImageContainer}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />

                  <Text style={styles.productTag}>{item.tag}</Text>

                  <Pressable
                    style={styles.heart}
                    onPress={() =>
                      Alert.alert('Wishlist', 'Added to wishlist')
                    }
                  >
                    <Text style={styles.heartText}>♡</Text>
                  </Pressable>
                </View>

                <Text style={styles.productName}>{item.name}</Text>

                <View style={styles.priceRow}>
                  <Text style={styles.price}>{item.price}</Text>
                  <Text style={styles.oldPrice}>{item.oldPrice}</Text>
                </View>

                {/* Product Rating */}
                <View style={styles.ratingRow}>
                  <Text style={styles.ratingStars}>
                    {'★'.repeat(roundedRating)}
                    {'☆'.repeat(5 - roundedRating)}
                  </Text>

                  <Text style={styles.ratingNumber}>
                    {averageRating.toFixed(1)}
                  </Text>

                  <Text style={styles.reviewCount}>
                    ({reviewCount} Reviews)
                  </Text>
                </View>

                {/* Add to Cart */}
                <Pressable
                  style={styles.addButton}
                  onPress={() => {
                    addToCart({
                      productId: item.productId,
                      name: item.name,
                      price: item.price,
                      oldPrice: item.oldPrice,
                      image: item.image,
                    });

                    Alert.alert('Cart', item.name + ' added to cart');
                  }}
                >
                  <Text style={styles.addButtonText}>+ ADD TO CART</Text>
                </Pressable>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.footer}>
          ZENVIO. • SHOP SMART. LIVE BETTER.
        </Text>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Text style={styles.navActive}>⌂ {'\n'}Home</Text>
        <Text style={styles.navItem}>▦ {'\n'}Categories</Text>
        <Text style={styles.navItem}>♡ {'\n'}Wishlist</Text>
        <Text style={styles.navItem}>♙ {'\n'}Profile</Text>
      </View>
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
    paddingHorizontal: 22,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logo: {
    color: '#F5C76A',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 3,
  },

  tagline: {
    color: '#C4CDDA',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },

  cart: {
    fontSize: 27,
  },

  trackOrder: {
    backgroundColor: '#172D49',
    marginHorizontal: 18,
    marginTop: 15,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  trackOrderText: {
    color: '#F5C76A',
    fontWeight: 'bold',
    fontSize: 15,
  },

  trackOrderArrow: {
    color: '#FFFFFF',
    fontSize: 18,
  },

  searchBox: {
    backgroundColor: '#FFFFFF',
    margin: 18,
    paddingHorizontal: 15,
    height: 50,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EAF0',
  },

  searchIcon: {
    fontSize: 25,
    color: '#172D49',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: '#172033',
  },

  filter: {
    fontSize: 23,
    color: '#172D49',
  },

  banner: {
    backgroundColor: '#172D49',
    marginHorizontal: 18,
    minHeight: 195,
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },

  bannerContent: {
    zIndex: 1,
  },

  bannerLabel: {
    color: '#F5C76A',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
  },

  bannerOffer: {
    color: '#F5C76A',
    fontWeight: 'bold',
    fontSize: 13,
    marginTop: 9,
  },

  shopButton: {
    backgroundColor: '#F5C76A',
    alignSelf: 'flex-start',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 7,
    marginTop: 13,
  },

  shopButtonText: {
    color: '#172D49',
    fontWeight: '900',
    fontSize: 11,
  },

  bannerEmoji: {
    fontSize: 65,
    alignSelf: 'center',
    marginRight: -8,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 19,
    marginTop: 27,
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#172033',
  },

  sectionSubtitle: {
    fontSize: 11,
    color: '#8992A2',
    marginTop: 3,
  },

  seeAll: {
    color: '#9B7732',
    fontWeight: 'bold',
    fontSize: 11,
  },

  category: {
    alignItems: 'center',
    marginLeft: 18,
  },

  categoryIcon: {
    width: 62,
    height: 62,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoryEmoji: {
    fontSize: 27,
  },

  categoryName: {
    fontSize: 11,
    color: '#333C4D',
    marginTop: 8,
    fontWeight: '600',
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },

  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 9,
    marginBottom: 14,
    elevation: 2,
  },

  productImageContainer: {
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#E9ECF2',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },

  productTag: {
    position: 'absolute',
    top: 8,
    left: 7,
    backgroundColor: '#F5C76A',
    color: '#172D49',
    fontSize: 8,
    fontWeight: '900',
    padding: 5,
    borderRadius: 4,
  },

  heart: {
    position: 'absolute',
    top: 6,
    right: 8,
    backgroundColor: '#FFFFFF',
    width: 27,
    height: 27,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heartText: {
    color: '#172D49',
    fontSize: 19,
  },

  productName: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    gap: 6,
  },

  price: {
    color: '#172D49',
    fontWeight: '900',
    fontSize: 14,
  },

  oldPrice: {
    color: '#999',
    fontSize: 10,
    textDecorationLine: 'line-through',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    gap: 4,
  },

  ratingStars: {
    color: '#D6A43B',
    fontSize: 12,
  },

  ratingNumber: {
    color: '#172D49',
    fontSize: 11,
    fontWeight: 'bold',
  },

  reviewCount: {
    color: '#8992A2',
    fontSize: 9,
  },

  addButton: {
    backgroundColor: '#172D49',
    padding: 10,
    borderRadius: 7,
    marginTop: 12,
    alignItems: 'center',
  },

  addButtonText: {
    color: '#F5C76A',
    fontSize: 10,
    fontWeight: '900',
  },

  footer: {
    textAlign: 'center',
    color: '#8992A2',
    fontSize: 9,
    marginVertical: 25,
    letterSpacing: 1,
  },

  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E8EAF0',
  },

  navActive: {
    color: '#172D49',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '900',
  },

  navItem: {
    color: '#8992A2',
    textAlign: 'center',
    fontSize: 11,
  },
});

