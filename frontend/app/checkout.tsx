import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';

interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
}

interface CartItem {
  product_id: string;
  quantity: number;
  price_snapshot: number;
  product: any;
}

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchCheckoutData();
  }, []);

  const fetchCheckoutData = async () => {
    try {
      const [cartRes, addressRes] = await Promise.all([
        api.get('/cart'),
        api.get('/address'),
      ]);

      setCartItems(cartRes.data.items || []);
      setTotal(cartRes.data.total || 0);
      setAddresses(addressRes.data);

      // Select default address if available
      const defaultAddr = addressRes.data.find((addr: Address) => addr.is_default);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr);
      } else if (addressRes.data.length > 0) {
        setSelectedAddress(addressRes.data[0]);
      }
    } catch (error) {
      console.error('Error fetching checkout data:', error);
      Alert.alert('Error', 'Failed to load checkout data');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedAddress) {
      Alert.alert('No Address', 'Please select a delivery address');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty');
      return;
    }

    setProcessingPayment(true);
    try {
      // For this implementation, we'll simulate Razorpay payment
      // In a real app, you would integrate Razorpay SDK
      
      Alert.alert(
        'Payment Gateway',
        'Razorpay payment integration will be implemented here.\n\nFor demo purposes, proceeding with order creation...',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setProcessingPayment(false) },
          { text: 'Proceed', onPress: () => createOrder() }
        ]
      );
    } catch (error) {
      console.error('Error processing payment:', error);
      Alert.alert('Error', 'Payment failed');
      setProcessingPayment(false);
    }
  };

  const createOrder = async () => {
    try {
      const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        title: item.product.title,
        quantity: item.quantity,
        price: item.price_snapshot,
        image: item.product.images?.[0] || null,
      }));

      const orderData = {
        shipping_address: {
          street: selectedAddress!.street,
          city: selectedAddress!.city,
          state: selectedAddress!.state,
          pincode: selectedAddress!.pincode,
          country: selectedAddress!.country,
          is_default: selectedAddress!.is_default,
        },
        items: orderItems,
      };

      await api.post('/orders/create', orderData);

      Alert.alert(
        'Success!',
        'Your order has been placed successfully',
        [
          { text: 'View Orders', onPress: () => router.replace('/orders') },
          { text: 'Continue Shopping', onPress: () => router.replace('/(tabs)/home') },
        ]
      );
    } catch (error: any) {
      console.error('Error creating order:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create order');
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity onPress={() => router.push('/address')}>
              <Text style={styles.changeButton}>
                {addresses.length === 0 ? 'Add Address' : 'Change'}
              </Text>
            </TouchableOpacity>
          </View>

          {selectedAddress ? (
            <View style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <Ionicons name="location" size={20} color="#FF6B35" />
                <Text style={styles.addressName}>{selectedAddress.name}</Text>
              </View>
              <Text style={styles.addressText}>
                {selectedAddress.street}, {selectedAddress.city}
              </Text>
              <Text style={styles.addressText}>
                {selectedAddress.state}, {selectedAddress.pincode}
              </Text>
              <Text style={styles.addressPhone}>Phone: {selectedAddress.phone}</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addAddressCard}
              onPress={() => router.push('/address')}
            >
              <Ionicons name="add-circle-outline" size={32} color="#FF6B35" />
              <Text style={styles.addAddressText}>Add Delivery Address</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cartItems.map((item) => (
            <View key={item.product_id} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>
                {item.product.title}
              </Text>
              <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>
                ₹{(item.price_snapshot * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Price Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>₹{total.toFixed(2)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Delivery Charges</Text>
            <Text style={styles.priceFree}>FREE</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Payment Button */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerTotal}>₹{total.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.payButton,
            (processingPayment || !selectedAddress || cartItems.length === 0) && styles.payButtonDisabled,
          ]}
          onPress={handlePayment}
          disabled={processingPayment || !selectedAddress || cartItems.length === 0}
        >
          {processingPayment ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.payButtonText}>Proceed to Payment</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  changeButton: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  addressCard: {
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  addAddressCard: {
    padding: 32,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E0E0E0',
    alignItems: 'center',
    gap: 12,
  },
  addAddressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B35',
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  orderItemName: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
  },
  orderItemQty: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 16,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    color: '#1A1A1A',
  },
  priceFree: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  footerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  footerTotal: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  payButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  payButtonDisabled: {
    opacity: 0.5,
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
});