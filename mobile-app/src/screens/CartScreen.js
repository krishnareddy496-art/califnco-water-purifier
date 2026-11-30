import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getProductImageSource } from '../config/productImages';
import MapPickerModal from '../components/MapPickerModal';
import RazorpayModal from '../components/RazorpayModal';

export default function CartScreen({ onNavigate }) {
  const { colors } = useTheme();
  const {
    cart,
    updateQuantity,
    subtotal,
    gstAmount,
    deliveryFee,
    grandTotal,
    hasMoqViolation
  } = useCart();
  const { profile, isApprovedDealer, updateSavedAddress } = useAuth();

  const [address, setAddress] = useState({
    street: profile?.address || 'Sector 62, Noida',
    city: profile?.city || 'Noida',
    state: profile?.state || 'Uttar Pradesh',
    pincode: profile?.pincode || '201301',
    lat: profile?.lat || 28.5355,
    lng: profile?.lng || 77.391
  });

  const [mapOpen, setMapOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (cart.length === 0) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: colors.bg }]}>
        <View style={[styles.emptyIcon, { backgroundColor: colors.cardAlt }]}>
          <Ionicons name="bag-handle-outline" size={40} color={colors.textMuted} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Your Cart is Empty</Text>
        <Text style={[styles.emptySub, { color: colors.textMuted }]}>
          Explore 52+ water purifiers, booster pumps, membranes, and genuine spares.
        </Text>
        <TouchableOpacity
          onPress={() => onNavigate('catalog')}
          style={[styles.browseBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>Browse Catalog</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MapPickerModal
        visible={mapOpen}
        initialCoords={{ lat: address.lat, lng: address.lng }}
        onClose={() => setMapOpen(false)}
        onSelectAddress={(picked) => {
          setAddress(picked);
          updateSavedAddress(picked);
        }}
      />

      <RazorpayModal
        visible={checkoutOpen}
        shippingAddress={address}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={() => onNavigate('orders')}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Shopping Cart</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>
            {isApprovedDealer ? 'Wholesale Bulk Order' : 'Standard Delivery Order'}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
          <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
            {cart.length} SKUs
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 30 }}>
        {/* Cart Items */}
        {cart.map((item) => {
          const price = isApprovedDealer ? item.wholesalePrice : item.retailPrice;
          const underMoq = isApprovedDealer && item.quantity < (item.minWholesaleQty || 5);

          return (
            <View
              key={item.id}
              style={[
                styles.itemCard,
                {
                  backgroundColor: colors.card,
                  borderColor: underMoq ? colors.danger : colors.border
                }
              ]}
            >
              <Image source={getProductImageSource(item)} style={styles.itemImg} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '800', color: colors.primary, marginTop: 2 }}>
                  ₹{price.toLocaleString('en-IN')} / unit
                </Text>
                {underMoq && (
                  <Text style={{ fontSize: 10, color: colors.danger, fontWeight: '700', marginTop: 2 }}>
                    Min Wholesale Qty is {item.minWholesaleQty} units
                  </Text>
                )}
              </View>

              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={[styles.stepper, { backgroundColor: colors.cardAlt }]}>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    style={[styles.stepBtn, { backgroundColor: colors.card }]}
                  >
                    <Ionicons name="remove" size={14} color={colors.text} />
                  </TouchableOpacity>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: colors.text, minWidth: 22, textAlign: 'center' }}>
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    style={[styles.stepBtn, { backgroundColor: colors.card }]}
                  >
                    <Ionicons name="add" size={14} color={colors.text} />
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>
                  ₹{(price * item.quantity).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          );
        })}

        {/* OpenStreetMap Delivery Location Card */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="map-outline" size={16} color={colors.primary} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: colors.text }}>Delivery Location</Text>
            </View>
            <TouchableOpacity
              onPress={() => setMapOpen(true)}
              style={[styles.mapBtn, { backgroundColor: colors.primarySoft }]}
            >
              <Ionicons name="pin" size={13} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>Pick on Map</Text>
            </TouchableOpacity>
          </View>

          <Text style={{ fontSize: 10, color: colors.success, fontWeight: '700' }}>
            OpenStreetMap GPS: {address.lat.toFixed(4)}° N, {address.lng.toFixed(4)}° E
          </Text>

          <TextInput
            value={address.street}
            onChangeText={(t) => setAddress({ ...address, street: t })}
            placeholder="Street / House No."
            placeholderTextColor={colors.textMuted}
            style={[styles.addrInput, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={address.city}
              onChangeText={(t) => setAddress({ ...address, city: t })}
              placeholder="City"
              placeholderTextColor={colors.textMuted}
              style={[styles.addrInput, { flex: 1, backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
            <TextInput
              value={address.pincode}
              onChangeText={(t) => setAddress({ ...address, pincode: t })}
              placeholder="Pincode"
              placeholderTextColor={colors.textMuted}
              style={[styles.addrInput, { width: 100, backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
          </View>
        </View>

        {/* Bill Summary */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textMuted, textTransform: 'uppercase' }}>
            Order Summary
          </Text>
          <View style={styles.billRow}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Items Subtotal</Text>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>
              ₹{subtotal.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Estimated GST (18%)</Text>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>
              ₹{gstAmount.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Delivery & Installation</Text>
            <Text style={{ color: colors.success, fontWeight: '700', fontSize: 12 }}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
            </Text>
          </View>
          <View style={[styles.billRow, { paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>Grand Total</Text>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 17 }}>
              ₹{grandTotal.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Checkout Footer */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View>
          <Text style={{ fontSize: 10, fontWeight: '700', color: colors.textMuted }}>TO PAY</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>
            ₹{grandTotal.toLocaleString('en-IN')}
          </Text>
        </View>

        <TouchableOpacity
          disabled={hasMoqViolation}
          onPress={() => setCheckoutOpen(true)}
          style={[
            styles.payBtn,
            {
              backgroundColor: hasMoqViolation ? colors.textMuted : isApprovedDealer ? colors.dealerAccent : colors.primary
            }
          ]}
        >
          <Text
            style={{
              color: isApprovedDealer && !hasMoqViolation ? '#0f172a' : '#fff',
              fontSize: 13,
              fontWeight: '800'
            }}
          >
            {hasMoqViolation ? 'Meet MOQ to Checkout' : 'Proceed to Pay →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  emptySub: { fontSize: 12, textAlign: 'center', marginTop: 6, marginBottom: 18 },
  browseBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  header: {
    paddingTop: 46,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: { fontSize: 18, fontWeight: '800' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  itemCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, borderWidth: 1 },
  itemImg: { width: 54, height: 54, borderRadius: 10, backgroundColor: '#fff' },
  itemName: { fontSize: 12, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 4, borderRadius: 10 },
  stepBtn: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  sectionCard: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 8 },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  addrInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8, fontSize: 12 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1
  },
  payBtn: { paddingHorizontal: 20, paddingVertical: 13, borderRadius: 12 }
});
