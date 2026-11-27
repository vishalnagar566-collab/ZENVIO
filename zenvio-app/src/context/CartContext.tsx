
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '@/constants/api';

// ================= TYPES =================

export type NewCartItem = {
  productId?: number;
  name: string;
  price: string;
  oldPrice: string;
  image: string;
  size?: string;
};

export type CartItem = NewCartItem & {
  id?: number;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  savedItems: CartItem[];
  addToCart: (product: NewCartItem) => Promise<boolean>;
  removeFromCart: (item: CartItem) => Promise<void>;
  updateQuantity: (item: CartItem, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  saveForLater: (item: CartItem) => Promise<void>;
  addSavedToCart: (item: CartItem) => Promise<void>;
  removeSavedItem: (item: CartItem) => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// ================= TOKEN HELPERS =================

const getStoredToken = async (key: string) => {
  try {
    const token = await SecureStore.getItemAsync(key);
    return token ? { key, token } : null;
  } catch (error) {
    console.log('Token Read Error:', error);
    return null;
  }
};

const hasSession = async () => {
  const access = await getStoredToken('accessToken');
  const refresh = await getStoredToken('refreshToken');
  return Boolean(access || refresh);
};

// ================= REFRESH ACCESS TOKEN =================

const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshData = await getStoredToken('refreshToken');

    if (!refreshData) return null;

    const response = await fetch(
      `${API_BASE_URL}/accounts/token/refresh/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshData.token }),
      }
    );

    if (!response.ok) {
      console.log('Token refresh failed:', response.status);
      return null;
    }

    const data = await response.json();

    if (!data.access) return null;

    await SecureStore.setItemAsync('accessToken', data.access);

    if (data.refresh) {
      await SecureStore.setItemAsync('refreshToken', data.refresh);
    }

    return data.access;
  } catch (error) {
    console.log('Token Refresh Error:', error);
    return null;
  }
};

// ================= AUTHENTICATED API =================

const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response | null> => {
  try {
    const accessData = await getStoredToken('accessToken');
    let accessToken = accessData?.token;

    if (!accessToken) {
      accessToken = (await refreshAccessToken()) || undefined;
    }

    if (!accessToken) return null;

    const makeRequest = (token: string) => {
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${token}`);

      return fetch(url, {
        ...options,
        headers,
      });
    };

    let response = await makeRequest(accessToken);

    if (response.status === 401) {
      const newToken = await refreshAccessToken();

      if (!newToken) return null;

      response = await makeRequest(newToken);
    }

    return response;
  } catch (error) {
    console.log('Authenticated Fetch Error:', error);
    return null;
  }
};

// ================= CART PROVIDER =================

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedItems, setSavedItems] = useState<CartItem[]>([]);

  const formatCartItem = (item: any): CartItem => {
    const product =
      typeof item.product === 'object' && item.product !== null
        ? item.product
        : item.product_details || {};

    return {
      id: item.id,
      productId:
        product.id ??
        item.product_id ??
        (typeof item.product === 'number' ? item.product : undefined),
      name:
        product.name ??
        item.product_name ??
        item.name ??
        'Product',
      price: String(
        product.price ??
        item.product_price ??
        item.price ??
        ''
      ),
      oldPrice: String(product.old_price ?? item.old_price ?? ''),
      image:
        product.image ??
        item.product_image ??
        item.image ??
        '',
      size: item.size || 'Free Size',
      quantity: Number(item.quantity) || 1,
    };
  };

  // ================= LOAD BACKEND CART =================

  const loadBackendCart = async () => {
    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/`,
        { method: 'GET' }
      );

      if (!response || !response.ok) {
        console.log('Backend Cart Load Failed');
        return;
      }

      const data = await response.json();

      const items = Array.isArray(data)
        ? data
        : data.items || data.cart_items || data.results || [];

      const activeItems: CartItem[] = [];
      const saved: CartItem[] = [];

      items.forEach((item: any) => {
        const formattedItem = formatCartItem(item);

        if (
          item.is_saved_for_later === true ||
          item.is_saved === true
        ) {
          saved.push(formattedItem);
        } else {
          activeItems.push(formattedItem);
        }
      });

      setCart(activeItems);
      setSavedItems(saved);

      console.log('Backend Cart Loaded:', activeItems.length);
    } catch (error) {
      console.log('Load Backend Cart Error:', error);
    }
  };

  // ================= REFRESH CART =================

  const refreshCart = async () => {
    if (await hasSession()) {
      await loadBackendCart();
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  // ================= ADD TO CART =================

  const addToCart = async (
    product: NewCartItem
  ): Promise<boolean> => {
    const selectedSize = product.size || 'Free Size';

    if (await hasSession()) {
      if (!product.productId) {
        console.log('Product ID is missing');
        return false;
      }

      try {
        const response = await authenticatedFetch(
          `${API_BASE_URL}/cart/add/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              product: product.productId,
              size: selectedSize,
              quantity: 1,
            }),
          }
        );

        if (!response || !response.ok) {
          console.log(
            'Add Cart API Error:',
            response ? await response.text() : 'No response'
          );
          return false;
        }

        await loadBackendCart();
        return true;
      } catch (error) {
        console.log('Add Cart Error:', error);
        return false;
      }
    }

    setCart(previousCart => {
      const existing = previousCart.find(
        item =>
          item.productId === product.productId &&
          item.size === selectedSize
      );

      if (existing) {
        return previousCart.map(item =>
          item.productId === product.productId &&
          item.size === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        { ...product, size: selectedSize, quantity: 1 },
      ];
    });

    return true;
  };

  // ================= REMOVE FROM CART =================

  const removeFromCart = async (item: CartItem) => {
    if (await hasSession()) {
      if (!item.id) {
        console.log('Cart item ID is missing');
        return;
      }

      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/remove/${item.id}/`,
        { method: 'DELETE' }
      );

      if (!response || !response.ok) {
        console.log(
          'Remove Cart Failed:',
          response ? await response.text() : 'No response'
        );
        return;
      }

      await loadBackendCart();
      return;
    }

    setCart(previousCart =>
      previousCart.filter(
        cartItem =>
          !(
            cartItem.productId === item.productId &&
            cartItem.size === item.size
          )
      )
    );
  };

  // ================= UPDATE QUANTITY =================

  const updateQuantity = async (
    item: CartItem,
    quantity: number
  ) => {
    if (quantity < 1) {
      await removeFromCart(item);
      return;
    }

    if (await hasSession()) {
      if (!item.id) {
        console.log('Cart item ID is missing');
        return;
      }

      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/update/${item.id}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity }),
        }
      );

      if (!response || !response.ok) {
        console.log(
          'Update Quantity Failed:',
          response ? await response.text() : 'No response'
        );
        return;
      }

      await loadBackendCart();
      return;
    }

    setCart(previousCart =>
      previousCart.map(cartItem =>
        cartItem.productId === item.productId &&
        cartItem.size === item.size
          ? { ...cartItem, quantity }
          : cartItem
      )
    );
  };

  // ================= CLEAR CART =================

  const clearCart = async () => {
    if (await hasSession()) {
      const currentItems = [...cart];

      for (const item of currentItems) {
        if (item.id) {
          await authenticatedFetch(
            `${API_BASE_URL}/cart/remove/${item.id}/`,
            { method: 'DELETE' }
          );
        }
      }
    }

    setCart([]);
  };

  // ================= SAVE FOR LATER =================

  const saveForLater = async (item: CartItem) => {
    if (await hasSession()) {
      if (!item.id) {
        console.log('Cart item ID is missing');
        return;
      }

      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/update/${item.id}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_saved_for_later: true }),
        }
      );

      if (!response || !response.ok) {
        console.log(
          'Save For Later Failed:',
          response ? await response.text() : 'No response'
        );
        return;
      }

      await loadBackendCart();
      return;
    }

    setCart(previousCart =>
      previousCart.filter(
        cartItem =>
          !(
            cartItem.productId === item.productId &&
            cartItem.size === item.size
          )
      )
    );

    setSavedItems(previousSaved => {
      const alreadySaved = previousSaved.some(
        savedItem =>
          savedItem.productId === item.productId &&
          savedItem.size === item.size
      );

      return alreadySaved ? previousSaved : [...previousSaved, item];
    });
  };

  // ================= ADD SAVED ITEM TO CART =================

  const addSavedToCart = async (item: CartItem) => {
    if (await hasSession()) {
      if (!item.id) {
        console.log('Saved item ID is missing');
        return;
      }

      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/update/${item.id}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_saved_for_later: false }),
        }
      );

      if (!response || !response.ok) {
        console.log(
          'Move Saved Item Failed:',
          response ? await response.text() : 'No response'
        );
        return;
      }

      await loadBackendCart();
      return;
    }

    setSavedItems(previousSaved =>
      previousSaved.filter(
        savedItem =>
          !(
            savedItem.productId === item.productId &&
            savedItem.size === item.size
          )
      )
    );

    setCart(previousCart => {
      const existing = previousCart.some(
        cartItem =>
          cartItem.productId === item.productId &&
          cartItem.size === item.size
      );

      if (existing) {
        return previousCart.map(cartItem =>
          cartItem.productId === item.productId &&
          cartItem.size === item.size
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        );
      }

      return [...previousCart, item];
    });
  };

  // ================= REMOVE SAVED ITEM =================

  const removeSavedItem = async (item: CartItem) => {
    if (await hasSession()) {
      if (!item.id) {
        console.log('Saved item ID is missing');
        return;
      }

      const response = await authenticatedFetch(
        `${API_BASE_URL}/cart/remove/${item.id}/`,
        { method: 'DELETE' }
      );

      if (!response || !response.ok) {
        console.log(
          'Remove Saved Item Failed:',
          response ? await response.text() : 'No response'
        );
        return;
      }

      await loadBackendCart();
      return;
    }

    setSavedItems(previousSaved =>
      previousSaved.filter(
        savedItem =>
          !(
            savedItem.productId === item.productId &&
            savedItem.size === item.size
          )
      )
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        savedItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
        saveForLater,
        addSavedToCart,
        removeSavedItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ================= USE CART =================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
