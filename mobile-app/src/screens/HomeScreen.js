import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProductImageSource } from '../config/productImages';

export default function HomeScreen({ products = [], onNavigate, onSelectProduct, onSelectCategory }) {
  const { colors } = useTheme();
  const { profile, isDealer, isApprovedDealer, dealerStatus } = useAuth();
  const { addToCart } = useCart();

  const categories = [
    { id: 'purifiers', name: 'Purifiers', icon: 'water-outline' },
    { id: 'dispensers', name: 'Dispensers', icon: 'snow-outline' },
    { id: 'pumps', name: 'Pumps', icon: 'flash-outline' },
    { id: 'filters', name: 'Filters', icon: 'funnel-outline' },
    { id: 'spares', name: 'Spares', icon: 'construct-outline' }
  ];

  const featured = products.slice(0, 6);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.locRow}>
          <View style={styles.locLeft}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={[styles.locText, { color: colors.text }]} numberOfLines={1}>
              {profile?.city || 'Noida'}, {profile?.state || 'UP'}
            </Text>
          </View>

          <View
            style={[
              styles.rolePill,
              {
                backgroundColor: isDealer ? colors.dealerSoft : colors.primarySoft
              }
            ]}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: '800',
                color: isDealer ? '#b45309' : colors.primary
              }}
            >
              {isDealer ? (isApprovedDealer ? 'APPROVED DEALER' : `DEALER (${dealerStatus.toUpperCase()})`) : 'CUSTOMER'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => onNavigate('catalog')}
          style={[styles.searchBar, { backgroundColor: colors.cardAlt }]}
        >
          <Ionicons name="search" size={16} color={colors.textMuted} />
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            Search 52+ purifiers, membranes, pumps...
          </Text>
        </TouchableOpacity>
      </View>

      {/* Hero Banner */}
      <View style={{ padding: 16 }}>
        <View
          style={[
            styles.heroCard,
            { backgroundColor: isApprovedDealer ? '#d97706' : '#0284c7' }
          ]}
        >
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>
              {isApprovedDealer ? 'WHOLESALE PRICING ACTIVE' : 'FACTORY DIRECT SAVINGS'}
            </Text>
          </View>
          <Text style={styles.heroTitle}>
            {isApprovedDealer
              ? 'Up to 45% Margins on Bulk Spare Orders'
              : 'Pure Mineral Water with Copper & Alkaline Tech'}
          </Text>
          <Text style={styles.heroSub}>
            {isApprovedDealer
              ? 'Verified GST dealers receive priority 24h dispatch'
              : 'Free installation & 1-year comprehensive warranty'}
          </Text>
          <TouchableOpacity
            onPress={() => onNavigate('catalog')}
            style={styles.heroBtn}
          >
            <Text style={styles.heroBtnText}>Explore 52 Products →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
          <TouchableOpacity onPress={() => onNavigate('catalog')}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>See All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.catRow}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => {
                onSelectCategory(cat.id);
                onNavigate('catalog');
              }}
              style={[styles.catCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.catIconBox, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name={cat.icon} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.catLabel, { color: colors.text }]} numberOfLines={1}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Service Desk Shortcut */}
      <View style={{ paddingHorizontal: 16, marginBottom: 18 }}>
        <TouchableOpacity
          onPress={() => onNavigate('service')}
          style={[styles.serviceBanner, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}
        >
          <View style={[styles.serviceIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="construct" size={20} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.serviceTitle, { color: colors.text }]}>Need Service or Filter Change?</Text>
            <Text style={{ color: colors.textMuted, fontSize: 11 }}>
              Book a certified Califnco technician in 60 seconds
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Featured Grid */}
      <View style={{ paddingHorizontal: 16 }}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {isApprovedDealer ? 'Wholesale Best Sellers' : 'Top Rated Purifiers'}
          </Text>
          <TouchableOpacity onPress={() => onNavigate('catalog')}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>View All →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {featured.map((item) => {
            const price = isApprovedDealer ? item.wholesalePrice : item.retailPrice;
            return (
              <View
                key={item.id}
                style={[styles.prodCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <TouchableOpacity onPress={() => onSelectProduct(item)}>
                  <View style={styles.imgWrap}>
                    <Image source={getProductImageSource(item)} style={styles.prodImg} resizeMode="contain" />
                    <View style={styles.ratingTag}>
                      <Ionicons name="star" size={10} color="#f59e0b" />
                      <Text style={{ fontSize: 10, fontWeight: '700', color: '#0f172a' }}>{item.rating}</Text>
                    </View>
                  </View>
                  <Text style={[styles.prodTitle, { color: colors.text }]} numberOfLines={2}>
                    {item.name}
                  </Text>
                </TouchableOpacity>

                <View style={styles.prodBottom}>
                  <View style={styles.priceLine}>
                    <Text style={[styles.prodPrice, { color: colors.text }]}>
                      ₹{price.toLocaleString('en-IN')}
                    </Text>
                    {isApprovedDealer && (
                      <Text style={[styles.strike, { color: colors.textMuted }]}>
                        ₹{item.retailPrice.toLocaleString('en-IN')}
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    onPress={() => addToCart(item)}
                    style={[
                      styles.addBtn,
                      { backgroundColor: isApprovedDealer ? colors.dealerAccent : colors.primary }
                    ]}
                  >
                    <Text
                      style={{
                        color: isApprovedDealer ? '#0f172a' : '#fff',
                        fontSize: 12,
                        fontWeight: '800'
                      }}
                    >
                      + Add {isApprovedDealer ? `(Min ${item.minWholesaleQty})` : 'to Cart'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 46,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10
  },
  locRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locLeft: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  locText: { fontSize: 13, fontWeight: '700' },
  rolePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12
  },
  heroCard: { borderRadius: 20, padding: 18 },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8
  },
  heroBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  heroTitle: { color: '#fff', fontSize: 18, fontWeight: '800', lineHeight: 23 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
  heroBtn: {
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10
  },
  heroBtnText: { color: '#0f172a', fontSize: 12, fontWeight: '800' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '800' },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  catCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6
  },
  catIconBox: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  catLabel: { fontSize: 10, fontWeight: '700' },
  serviceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1
  },
  serviceIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  serviceTitle: { fontSize: 13, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  prodCard: {
    width: '48.3%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    justifyContent: 'space-between'
  },
  imgWrap: { height: 110, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', marginBottom: 8 },
  prodImg: { width: '100%', height: '100%' },
  ratingTag: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    elevation: 2
  },
  prodTitle: { fontSize: 12, fontWeight: '700', lineHeight: 16, minHeight: 32 },
  prodBottom: { marginTop: 8, gap: 6 },
  priceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  prodPrice: { fontSize: 14, fontWeight: '800' },
  strike: { fontSize: 10, textDecorationLine: 'line-through' },
  addBtn: { paddingVertical: 8, borderRadius: 10, alignItems: 'center' }
});
