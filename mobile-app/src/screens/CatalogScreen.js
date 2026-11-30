import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProductImageSource } from '../config/productImages';

export default function CatalogScreen({
  products = [],
  selectedCategory = 'all',
  onSelectCategory,
  onSelectProduct
}) {
  const { colors } = useTheme();
  const { isDealer, isApprovedDealer, dealerStatus } = useAuth();
  const { addToCart } = useCart();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const categories = [
    { id: 'all', label: `All (${products.length})` },
    { id: 'purifiers', label: 'Purifiers' },
    { id: 'dispensers', label: 'Dispensers' },
    { id: 'pumps', label: 'Pumps' },
    { id: 'filters', label: 'Filters' },
    { id: 'spares', label: 'Spares' }
  ];

  const filtered = products
    .filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.brand || '').toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      const pa = isApprovedDealer ? a.wholesalePrice : a.retailPrice;
      const pb = isApprovedDealer ? b.wholesalePrice : b.retailPrice;
      if (sortBy === 'asc') return pa - pb;
      if (sortBy === 'desc') return pb - pa;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return 0;
    });

  const cycleSort = () => {
    const order = ['featured', 'asc', 'desc', 'rating'];
    const next = order[(order.indexOf(sortBy) + 1) % order.length];
    setSortBy(next);
  };

  const sortLabels = {
    featured: 'Featured',
    asc: 'Price ↑',
    desc: 'Price ↓',
    rating: 'Top Rated'
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.topRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Product Catalog</Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              {isApprovedDealer
                ? 'Wholesale Dealer Rates Active'
                : isDealer
                ? `Dealer (${dealerStatus}) — Retail prices until approved`
                : `${filtered.length} Certified Items`}
            </Text>
          </View>
          <TouchableOpacity
            onPress={cycleSort}
            style={[styles.sortBtn, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}
          >
            <Ionicons name="swap-vertical" size={14} color={colors.primary} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: colors.text }}>
              {sortLabels[sortBy]}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.searchBox, { backgroundColor: colors.cardAlt }]}>
          <Ionicons name="search" size={16} color={colors.textMuted} />
          <TextInput
            placeholder="Search purifiers, membranes, booster pumps..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, fontSize: 12, color: colors.text }}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((c) => {
            const active = selectedCategory === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => onSelectCategory(c.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? colors.primary : colors.cardAlt
                  }
                ]}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#fff' : colors.textMuted }}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Products 2-column grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 40, color: colors.textMuted, fontSize: 13 }}>
            No products matching your search.
          </Text>
        }
        renderItem={({ item }) => {
          const price = isApprovedDealer ? item.wholesalePrice : item.retailPrice;
          return (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity onPress={() => onSelectProduct(item)}>
                <View style={styles.imgBox}>
                  <Image source={getProductImageSource(item)} style={styles.img} resizeMode="contain" />
                  <View style={styles.catTag}>
                    <Text style={styles.catTagText}>{item.category.toUpperCase()}</Text>
                  </View>
                  <View style={styles.starTag}>
                    <Ionicons name="star" size={10} color="#f59e0b" />
                    <Text style={{ fontSize: 10, fontWeight: '700', color: '#0f172a' }}>{item.rating}</Text>
                  </View>
                </View>

                <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{item.brand}</Text>
              </TouchableOpacity>

              <View style={{ marginTop: 8, gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                    <Text style={[styles.price, { color: colors.text }]}>
                      ₹{price.toLocaleString('en-IN')}
                    </Text>
                    {isApprovedDealer && (
                      <Text style={{ fontSize: 10, color: colors.textMuted, textDecorationLine: 'line-through' }}>
                        ₹{item.retailPrice.toLocaleString('en-IN')}
                      </Text>
                    )}
                  </View>
                  {isApprovedDealer && (
                    <Text style={{ fontSize: 9, fontWeight: '800', color: '#b45309' }}>
                      MOQ {item.minWholesaleQty}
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
                  <Ionicons
                    name="cart-outline"
                    size={14}
                    color={isApprovedDealer ? '#0f172a' : '#fff'}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '800',
                      color: isApprovedDealer ? '#0f172a' : '#fff'
                    }}
                  >
                    Add
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 46, paddingHorizontal: 14, paddingBottom: 10, borderBottomWidth: 1, gap: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800' },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12
  },
  catScroll: { gap: 8, paddingTop: 2 },
  catPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  row: { justifyContent: 'space-between', marginBottom: 10 },
  card: {
    width: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    justifyContent: 'space-between'
  },
  imgBox: { height: 112, backgroundColor: '#fff', borderRadius: 10, overflow: 'hidden', marginBottom: 8 },
  img: { width: '100%', height: '100%' },
  catTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(15,23,42,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5
  },
  catTagText: { color: '#fff', fontSize: 8, fontWeight: '800' },
  starTag: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#fff',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6
  },
  name: { fontSize: 12, fontWeight: '700', lineHeight: 16, minHeight: 32 },
  price: { fontSize: 14, fontWeight: '800' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10
  }
});
