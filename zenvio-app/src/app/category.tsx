import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { API_BASE_URL } from '@/constants/api';

type Product = {
  id: number;
  name: string;
  price: string;
  old_price: string | null;
  image: string | null;
  description: string;
  size: string[];
};

export default function CategoryScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams<{ name: string }>();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!name) {
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(
      `${API_BASE_URL}/products/?category=${encodeURIComponent(name)}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error('Products load nahi ho paaye');
        }
        return response.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.log('Category Products Error:', error);
        Alert.alert('Error', 'Products load nahi ho paaye.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [name]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </Pressable>

        <Text style={styles.heading}>{name || 'Category'}</Text>

        <View style={{ width: 25 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#172D49"
            style={{ marginTop: 50 }}
          />
        ) : products.length === 0 ? (
          <Text style={styles.message}>
            Is category mein abhi koi product available nahi hai.
          </Text>
        ) : (
          <View style={styles.productGrid}>
            {products.map((item) => (
              <Pressable
                key={item.id}
                style={styles.productCard}
                onPress={() =>
                  router.push({
                    pathname: '/product',
                    params: {
                      productId: String(item.id),
                      name: item.name,
                      price: `₹${item.price}`,
                      oldPrice: item.old_price
                        ? `₹${item.old_price}`
                        : '',
                      image: item.image || '',
                      tag: 'PRODUCT',
                      description: item.description || '',
                      sizes: JSON.stringify(
                        Array.isArray(item.size) && item.size.length > 0
                          ? item.size
                          : ['Free Size']
                      ),
                    },
                  })
                }
              >
                <View style={styles.imageBox}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.productImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.noImage}>No Image</Text>
                  )}
                </View>

                <Text style={styles.productName}>{item.name}</Text>

                <Text style={styles.price}>₹{item.price}</Text>
              </Pressable>
            ))}
          </View>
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
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    color: '#FFFFFF',
    fontSize: 28,
  },
  heading: {
    color: '#F5C76A',
    fontSize: 20,
    fontWeight: '900',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 15,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 9,
    marginBottom: 14,
  },
  imageBox: {
    height: 140,
    backgroundColor: '#E9ECF2',
    borderRadius: 9,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    color: '#8992A2',
  },
  productName: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
  },
  price: {
    color: '#172D49',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 7,
  },
  message: {
    textAlign: 'center',
    color: '#8992A2',
    marginTop: 50,
    paddingHorizontal: 20,
  },
});
