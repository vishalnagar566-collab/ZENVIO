
import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCart } from '../../context/CartContext';

export default function CartScreen() {
  const {
    cart,
    savedItems,
    removeFromCart,
    updateQuantity,
    saveForLater,
    addSavedToCart,
    removeSavedItem,
    refreshCart,
  } = useCart();

  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      refreshCart();
    }, [refreshCart])
  );

  const grandTotal = cart.reduce((total, item) => {
    const price = Number(String(item.price).replace(/[₹,]/g, ''));
    return total + (Number.isFinite(price) ? price * item.quantity : 0);
  }, 0);

  const renderImage = (image: string) =>
    image ? (
      <Image source={{ uri: image }} style={styles.image} />
    ) : (
      <View style={styles.imagePlaceholder}>
        <Text style={styles.placeholderText}>No Image</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>My Cart</Text>
        <Text style={styles.subheading}>
          Review your items before checkout
        </Text>

        {/* CART SECTION */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shopping Cart</Text>
          <Text style={styles.count}>{cart.length} Items</Text>
        </View>

        {cart.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🛍️</Text>
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptyText}>
              Add something you love to your cart.
            </Text>

            <Pressable
              style={styles.shopButton}
              onPress={() => router.push('/tabs')}
            >
              <Text style={styles.shopButtonText}>CONTINUE SHOPPING</Text>
            </Pressable>
          </View>
        ) : (
          cart.map((item, index) => (
            <View
              style={styles.card}
              key={`${item.productId}-${item.size}-${index}`}
            >
              {renderImage(item.image)}

              <View style={styles.details}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.price}>{item.price}</Text>
                <Text style={styles.size}>Size: {item.size}</Text>

                <View style={styles.quantityRow}>
                  <Pressable
                    style={styles.qtyButton}
                    onPress={() =>
                      updateQuantity(item, item.quantity - 1)
                    }
                  >
                    <Text style={styles.qtyText}>−</Text>
                  </Pressable>

                  <Text style={styles.quantity}>{item.quantity}</Text>

                  <Pressable
                    style={styles.qtyButton}
                    onPress={() =>
                      updateQuantity(item, item.quantity + 1)
                    }
                  >
                    <Text style={styles.qtyText}>+</Text>
                  </Pressable>
                </View>

                <View style={styles.actionRow}>
                  <Pressable onPress={() => saveForLater(item)}>
                    <Text style={styles.saveText}>♡ Save for Later</Text>
                  </Pressable>

                  <Pressable onPress={() => removeFromCart(item)}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}

        {/* TOTAL AND CHECKOUT */}
        {cart.length > 0 && (
          <View style={styles.totalBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalPrice}>
                ₹{grandTotal.toLocaleString('en-IN')}
              </Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery</Text>
              <Text style={styles.freeText}>Calculated at checkout</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.grandLabel}>Grand Total</Text>
              <Text style={styles.grandPrice}>
                ₹{grandTotal.toLocaleString('en-IN')}
              </Text>
            </View>

            <Pressable
              style={styles.checkoutButton}
              onPress={() => router.push('/checkout' as any)}
            >
              <Text style={styles.checkoutButtonText}>
                PROCEED TO CHECKOUT →
              </Text>
            </Pressable>
          </View>
        )}

        {/* SAVE FOR LATER SECTION */}
        <View style={styles.savedHeader}>
          <View>
            <Text style={styles.sectionTitle}>Save for Later</Text>
            <Text style={styles.savedSubtitle}>
              Your favorites, saved for another time
            </Text>
          </View>
          <Text style={styles.count}>{savedItems.length} Items</Text>
        </View>

        {savedItems.length === 0 ? (
          <View style={styles.savedEmptyBox}>
            <Text style={styles.savedEmptyText}>
              ♡ No saved items yet
            </Text>
            <Text style={styles.savedHint}>
              Products you save from your cart will appear here.
            </Text>
          </View>
        ) : (
          savedItems.map((item, index) => (
            <View
              style={styles.card}
              key={`saved-${item.productId}-${item.size}-${index}`}
            >
              {renderImage(item.image)}

              <View style={styles.details}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.price}>{item.price}</Text>
                <Text style={styles.size}>Size: {item.size}</Text>

                <Text style={styles.savedQuantity}>
                  Quantity: {item.quantity}
                </Text>

                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.addButton}
                    onPress={() => addSavedToCart(item)}
                  >
                    <Text style={styles.addButtonText}>+ Add to Cart</Text>
                  </Pressable>

                  <Pressable onPress={() => removeSavedItem(item)}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101B3F',
    paddingHorizontal: 18,
  },
  heading: {
    color: '#D9B45B',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 12,
  },
  subheading: {
    color: '#B9C1D5',
    fontSize: 13,
    marginTop: 5,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#D9B45B',
    fontSize: 21,
    fontWeight: 'bold',
  },
  count: {
    color: '#D9B45B',
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  image: {
    width: 100,
    height: 115,
    borderRadius: 11,
    backgroundColor: '#EEF0F5',
  },
  imagePlaceholder: {
    width: 100,
    height: 115,
    borderRadius: 11,
    backgroundColor: '#E9EDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#747B8A',
    fontSize: 12,
  },
  details: {
    flex: 1,
    marginLeft: 13,
    justifyContent: 'center',
  },
  name: {
    color: '#101B3F',
    fontSize: 15,
    fontWeight: 'bold',
  },
  price: {
    color: '#101B3F',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 5,
  },
  size: {
    color: '#747B8A',
    fontSize: 12,
    marginTop: 4,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginTop: 9,
  },
  qtyButton: {
    backgroundColor: '#D9B45B',
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    color: '#101B3F',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantity: {
    color: '#101B3F',
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 12,
  },
  saveText: {
    color: '#101B3F',
    fontSize: 12,
    fontWeight: 'bold',
  },
  removeText: {
    color: '#C0392B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  totalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginTop: 5,
    marginBottom: 28,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  totalLabel: {
    color: '#747B8A',
    fontSize: 14,
  },
  totalPrice: {
    color: '#101B3F',
    fontWeight: '600',
  },
  freeText: {
    color: '#747B8A',
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  grandLabel: {
    color: '#101B3F',
    fontSize: 17,
    fontWeight: 'bold',
  },
  grandPrice: {
    color: '#101B3F',
    fontSize: 20,
    fontWeight: 'bold',
  },
  checkoutButton: {
    backgroundColor: '#D9B45B',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 17,
  },
  checkoutButtonText: {
    color: '#101B3F',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.7,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginBottom: 28,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    color: '#101B3F',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 10,
  },
  emptyText: {
    color: '#747B8A',
    fontSize: 13,
    marginTop: 7,
    textAlign: 'center',
  },
  shopButton: {
    backgroundColor: '#D9B45B',
    padding: 13,
    borderRadius: 9,
    marginTop: 18,
  },
  shopButtonText: {
    color: '#101B3F',
    fontWeight: 'bold',
    fontSize: 12,
  },
  savedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  savedSubtitle: {
    color: '#B9C1D5',
    fontSize: 11,
    marginTop: 5,
  },
  savedEmptyBox: {
    borderWidth: 1,
    borderColor: '#536080',
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  savedEmptyText: {
    color: '#D9B45B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  savedHint: {
    color: '#B9C1D5',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  savedQuantity: {
    color: '#747B8A',
    fontSize: 12,
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#D9B45B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#101B3F',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomSpace: {
    height: 30,
  },
});
