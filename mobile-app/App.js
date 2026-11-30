import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';
import { firestoreService } from './src/services/firestoreService';

import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import ServiceScreen from './src/screens/ServiceScreen';
import CartScreen from './src/screens/CartScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import DealerScreen from './src/screens/DealerScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ProductDetailModal from './src/components/ProductDetailModal';

function MainApp() {
  const { isDark, colors } = useTheme();
  const { user, loading, isDealer } = useAuth();
  const { totalItems } = useCart();

  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const unsub = firestoreService.subscribeProducts(setProducts);
    return unsub;
  }, []);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10, color: colors.textMuted, fontSize: 13 }}>
          Connecting to Califnco Firebase...
        </Text>
      </View>
    );
  }

  if (!user) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <AuthScreen />
      </>
    );
  }

  const navItems = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'catalog', label: 'Catalog', icon: 'grid' },
    { id: 'service', label: 'Service', icon: 'construct' },
    { id: 'cart', label: 'Cart', icon: 'bag-handle', badge: totalItems },
    { id: isDealer ? 'dealer' : 'orders', label: isDealer ? 'Dealer' : 'Orders', icon: isDealer ? 'briefcase' : 'receipt' },
    { id: 'profile', label: 'Account', icon: 'person' }
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <HomeScreen
            products={products}
            onNavigate={setTab}
            onSelectProduct={setSelectedProduct}
            onSelectCategory={setSelectedCategory}
          />
        )}
        {tab === 'catalog' && (
          <CatalogScreen
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={setSelectedProduct}
          />
        )}
        {tab === 'service' && <ServiceScreen />}
        {tab === 'cart' && <CartScreen onNavigate={setTab} />}
        {tab === 'orders' && <OrdersScreen onNavigate={setTab} />}
        {tab === 'dealer' && <DealerScreen onNavigate={setTab} />}
        {tab === 'profile' && <ProfileScreen onNavigate={setTab} />}
      </View>

      {/* Bottom Tab Navigation */}
      <View style={[styles.tabBar, { backgroundColor: colors.navBg, borderTopColor: colors.border }]}>
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => setTab(item.id)}
              style={styles.tabBtn}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons
                  name={active ? item.icon : `${item.icon}-outline`}
                  size={21}
                  color={active ? colors.primary : colors.textMuted}
                />
                {item.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
              </View>
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: active ? '800' : '600',
                  color: active ? colors.primary : colors.textMuted,
                  marginTop: 2
                }}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Global Product Detail + Lightbox Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onNavigateCart={() => setTab('cart')}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <MainApp />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 14,
    paddingHorizontal: 6
  },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#ef4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800' }
});
