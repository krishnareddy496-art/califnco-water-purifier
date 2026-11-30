import React, { useState, useEffect } from 'react';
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
import { firestoreService } from '../services/firestoreService';
import { getProductImageSource } from '../config/productImages';

export default function OrdersScreen({ onNavigate }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const unsub = firestoreService.subscribeUserOrders(user?.uid, setOrders);
    return unsub;
  }, [user?.uid]);

  const steps = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
  const getStepIdx = (status) => {
    const idx = steps.indexOf((status || '').toLowerCase());
    return idx >= 0 ? idx : 0;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Live Order Tracking</Text>
        <Text style={{ fontSize: 11, color: colors.success, fontWeight: '700' }}>
          ● Synced in Real-Time with Firestore & Admin HQ
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 30 }}>
        {orders.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={44} color={colors.textMuted} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 10 }}>
              No Orders Yet
            </Text>
            <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 4 }}>
              Place an order in the app to watch it sync live to the Admin Panel and Firestore!
            </Text>
            <TouchableOpacity
              onPress={() => onNavigate('catalog')}
              style={[styles.cta, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>Shop Catalog</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order) => {
            const currentIdx = getStepIdx(order.orderStatus);
            return (
              <View
                key={order.id}
                style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.cardTop, { borderBottomColor: colors.border }]}>
                  <View>
                    <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>ORDER ID</Text>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text }}>{order.id}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: colors.primarySoft }]}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primary }}>
                      {(order.orderStatus || 'placed').toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Timeline */}
                <View style={styles.timeline}>
                  {steps.map((st, idx) => {
                    const active = idx <= currentIdx;
                    return (
                      <View key={st} style={styles.stepCol}>
                        <View
                          style={[
                            styles.dot,
                            { backgroundColor: active ? colors.primary : colors.cardAlt }
                          ]}
                        >
                          <Text style={{ fontSize: 9, fontWeight: '800', color: active ? '#fff' : colors.textMuted }}>
                            {active ? '✓' : idx + 1}
                          </Text>
                        </View>
                        <Text
                          style={{
                            fontSize: 9,
                            marginTop: 4,
                            fontWeight: active ? '800' : '600',
                            color: active ? colors.primary : colors.textMuted,
                            textTransform: 'capitalize'
                          }}
                        >
                          {st}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Items */}
                <View style={{ gap: 6 }}>
                  {(order.items || []).map((it, idx) => (
                    <View key={idx} style={styles.itemRow}>
                      <Image
                        source={getProductImageSource({ id: it.productId, imageUrl: it.imageUrl })}
                        style={styles.thumb}
                        resizeMode="contain"
                      />
                      <Text style={{ flex: 1, fontSize: 12, fontWeight: '600', color: colors.text }} numberOfLines={1}>
                        {it.name}
                      </Text>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textMuted }}>
                        x{it.quantity} · ₹{((it.price || 0) * (it.quantity || 1)).toLocaleString('en-IN')}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.cardBottom, { borderTopColor: colors.border }]}>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>
                    {new Date(order.createdAt).toLocaleString()}
                  </Text>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text }}>
                    ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 46, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 2 },
  title: { fontSize: 18, fontWeight: '800' },
  empty: { paddingTop: 70, alignItems: 'center', paddingHorizontal: 24 },
  cta: { marginTop: 14, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottomWidth: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  timeline: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  stepCol: { alignItems: 'center', flex: 1 },
  dot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  thumb: { width: 32, height: 32, borderRadius: 6, backgroundColor: '#fff' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1 }
});
