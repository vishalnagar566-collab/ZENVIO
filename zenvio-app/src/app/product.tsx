
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { useCart } from '@/context/CartContext';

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
      return parsed.map(size => String(size).trim()).filter(Boolean);
    }
  } catch {
    // Normal comma-separated sizes
  }

  return productSizes
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map(size => size.replace(/['"]/g, '').trim())
    .filter(Boolean);
})();

  const [selectedSize, setSelectedSize] = useState('');

  const handleAddToCart = async () => {
    if (!selectedSize) {
      Alert.alert('Select Size', 'Please select a size first.');
      return;
    }

    if (!actualProductId || Number.isNaN(Number(actualProductId))) {
      Alert.alert(
        'Error',
        'Product ID is missing. Please reopen the product.'
      );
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
        Alert.alert(
          'Success',
          'Product added to cart!',
          [
            {
              text: 'Go to Cart',
              onPress: () => router.push('/cart' as any),
            },
            {
              text: 'Continue Shopping',
              style: 'cancel',
            },
          ]
        );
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

  return (
    <SafeAreaView style={styles.container}>
      <ExpoStatusBar style="light"  />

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
            <Text style={styles.placeholderText}>
              No Image Available
            </Text>
          </View>
        )}

        <View style={styles.details}>
          {productTag ? (
            <Text style={styles.tag}>{productTag}</Text>
          ) : null}

          <Text style={styles.productName}>
            {productName || 'Product'}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {productPrice || ''}
            </Text>

            {productOldPrice ? (
              <Text style={styles.oldPrice}>
                {productOldPrice}
              </Text>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>Description</Text>

          <Text style={styles.description}>
            {productDescription ||
              'Premium quality product from ZENVIO.'}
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

          <Pressable
            style={styles.addButton}
            onPress={handleAddToCart}
          >
            <Text style={styles.addButtonText}>
              ADD TO CART
            </Text>
          </Pressable>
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
});
