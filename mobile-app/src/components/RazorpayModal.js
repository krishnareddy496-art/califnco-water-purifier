import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { firestoreService } from '../services/firestoreService';

const WebView = Platform.OS !== 'web' ? require('react-native-webview').WebView : null;

const RAZORPAY_TEST_KEY = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || '';

export default function RazorpayModal({ visible, shippingAddress, onClose, onOrderComplete }) {
  const { colors } = useTheme();
  const { cart, grandTotal, clearCart } = useCart();
  const { user, profile, role } = useAuth();

  const [method, setMethod] = useState('razorpay_upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLiveWebView, setShowLiveWebView] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [notifLogs, setNotifLogs] = useState([]);

  const submitFirestoreOrder = async (paymentMethodLabel, paymentStatus, rzpId) => {
    setIsProcessing(true);
    try {
      const payload = {
        customerId: user?.uid || 'guest',
        customerName: profile?.companyName
          ? `${profile.companyName} (${profile.name})`
          : profile?.name || 'Customer',
        customerEmail: profile?.email || user?.email || 'customer@califnco.in',
        customerPhone: profile?.phone || '+91 98765 43210',
        role,
        items: cart.map((i) => ({
          productId: i.id,
          name: i.name,
          price: role === 'dealer' ? i.wholesalePrice : i.retailPrice,
          quantity: i.quantity,
          imageUrl: i.imageUrl
        })),
        totalAmount: grandTotal,
        paymentMethod: paymentMethodLabel,
        paymentStatus,
        razorpayPaymentId: rzpId,
        shippingAddress
      };

      const { order, notifications } = await firestoreService.placeOrder(payload);
      clearCart();
      setNotifLogs(notifications);
      setCompletedOrder(order);
    } catch (err) {
      alert('Failed to write order to Firestore: ' + err.message);
    } finally {
      setIsProcessing(false);
      setShowLiveWebView(false);
    }
  };

  const handlePayClick = () => {
    if (method === 'cod') {
      submitFirestoreOrder('Cash on Delivery', 'pending', null);
      return;
    }

    // If user supplied a real rzp_test_ key and is on native Android, open official Razorpay WebView
    if (RAZORPAY_TEST_KEY.startsWith('rzp_test_') && Platform.OS !== 'web') {
      setShowLiveWebView(true);
      return;
    }

    // Test Mode Simulation (zero KYC needed)
    const testRef = `pay_test_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    submitFirestoreOrder('Razorpay Test Mode', 'paid', testRef);
  };

  const razorpayCheckoutHtml = `
    <!DOCTYPE html>
    <html>
      <head><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
      <body style="font-family:sans-serif;text-align:center;padding-top:40px;">
        <p>Opening Razorpay Test Checkout...</p>
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        <script>
          var options = {
            key: "${RAZORPAY_TEST_KEY}",
            amount: ${grandTotal * 100},
            currency: "INR",
            name: "Califnco Pure",
            description: "Water Purifier & Spares Order",
            prefill: {
              name: "${profile?.name || 'Customer'}",
              email: "${profile?.email || 'customer@califnco.in'}",
              contact: "${profile?.phone || '9876543210'}"
            },
            theme: { color: "#0284c7" },
            handler: function(response) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ status: "success", paymentId: response.razorpay_payment_id }));
            },
            modal: {
              ondismiss: function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({ status: "dismissed" }));
              }
            }
          };
          var rzp = new Razorpay(options);
          rzp.open();
        </script>
      </body>
    </html>
  `;

  const handleDone = () => {
    setCompletedOrder(null);
    onClose();
    onOrderComplete();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {showLiveWebView ? (
            <View style={{ height: 520 }}>
              <WebView
                source={{
                  html: razorpayCheckoutHtml,
                  baseUrl: 'https://califnco-admin-plum.vercel.app'
                }}
                originWhitelist={['*']}
                javaScriptEnabled
                domStorageEnabled
                onMessage={(e) => {
                  try {
                    const msg = JSON.parse(e.nativeEvent.data);
                    if (msg.status === 'success') {
                      submitFirestoreOrder('Razorpay Test Mode', 'paid', msg.paymentId);
                    } else {
                      setShowLiveWebView(false);
                    }
                  } catch {}
                }}
              />
            </View>
          ) : completedOrder ? (
            <View style={styles.successBox}>
              <View style={[styles.successIcon, { backgroundColor: colors.successSoft }]}>
                <Ionicons name="checkmark-circle" size={44} color="#059669" />
              </View>
              <Text style={[styles.successTitle, { color: colors.text }]}>
                Order #{completedOrder.id} Placed!
              </Text>
              <Text style={[styles.successSub, { color: colors.textMuted }]}>
                Synced live to Cloud Firestore & Califnco Admin Panel.
              </Text>

              <View style={[styles.receiptBox, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}>
                <View style={styles.receiptRow}>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>Total Amount</Text>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>
                    ₹{completedOrder.totalAmount.toLocaleString('en-IN')}
                  </Text>
                </View>
                {completedOrder.razorpayPaymentId && (
                  <View style={styles.receiptRow}>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>Razorpay Ref</Text>
                    <Text style={{ color: '#059669', fontWeight: '700', fontSize: 12 }}>
                      {completedOrder.razorpayPaymentId}
                    </Text>
                  </View>
                )}
                {notifLogs.map((n, idx) => (
                  <Text key={idx} style={{ color: colors.primary, fontSize: 10, marginTop: 4 }}>
                    ✓ {n.channel}: {n.status}
                  </Text>
                ))}
              </View>

              <TouchableOpacity
                onPress={handleDone}
                style={[styles.primaryBtn, { backgroundColor: colors.primary, width: '100%' }]}
              >
                <Text style={styles.primaryBtnText}>Track Live Order →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {/* Razorpay Top Bar */}
              <View style={styles.rzpHeader}>
                <View style={styles.rzpBrandRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="shield-checkmark" size={18} color="#38bdf8" />
                    <Text style={styles.rzpBrand}>Razorpay Checkout</Text>
                  </View>
                  <View style={styles.testTag}>
                    <Text style={styles.testTagText}>rzp_test_mode</Text>
                  </View>
                </View>
                <Text style={styles.payLabel}>PAYABLE TO CALIFNCO PURE</Text>
                <Text style={styles.payAmt}>₹{grandTotal.toLocaleString('en-IN')}</Text>
              </View>

              {/* Options */}
              <View style={styles.optionsBox}>
                {[
                  { id: 'razorpay_upi', label: 'UPI / QR Code', sub: 'GPay, PhonePe, Paytm (Test)', icon: 'phone-portrait-outline' },
                  { id: 'razorpay_card', label: 'Card Payment', sub: 'Test Card: 4111 1111 1111 1111', icon: 'card-outline' },
                  { id: 'cod', label: 'Cash / Pay on Delivery', sub: 'Pay at doorstep after delivery', icon: 'cash-outline' }
                ].map((opt) => {
                  const selected = method === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => setMethod(opt.id)}
                      style={[
                        styles.optionRow,
                        {
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected ? colors.primarySoft : colors.card
                        }
                      ]}
                    >
                      <Ionicons name={opt.icon} size={20} color={selected ? colors.primary : colors.textMuted} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.optTitle, { color: colors.text }]}>{opt.label}</Text>
                        <Text style={[styles.optSub, { color: colors.textMuted }]}>{opt.sub}</Text>
                      </View>
                      <Ionicons
                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={selected ? colors.primary : colors.textMuted}
                      />
                    </TouchableOpacity>
                  );
                })}

                <View style={styles.btnRow}>
                  <TouchableOpacity
                    onPress={onClose}
                    disabled={isProcessing}
                    style={[styles.cancelBtn, { backgroundColor: colors.cardAlt }]}
                  >
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handlePayClick}
                    disabled={isProcessing}
                    style={[styles.primaryBtn, { backgroundColor: '#059669', flex: 1.5 }]}
                  >
                    {isProcessing ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.primaryBtnText}>
                        Confirm & Pay ₹{grandTotal.toLocaleString('en-IN')}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.75)',
    justifyContent: 'center',
    padding: 20
  },
  card: { borderRadius: 22, overflow: 'hidden' },
  rzpHeader: { backgroundColor: '#0f172a', padding: 18 },
  rzpBrandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rzpBrand: { color: '#fff', fontSize: 14, fontWeight: '800' },
  testTag: { backgroundColor: 'rgba(56,189,248,0.2)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  testTagText: { color: '#7dd3fc', fontSize: 10, fontWeight: '700' },
  payLabel: { color: '#94a3b8', fontSize: 10, fontWeight: '700', marginTop: 14 },
  payAmt: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 2 },
  optionsBox: { padding: 16, gap: 10 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5
  },
  optTitle: { fontSize: 13, fontWeight: '700' },
  optSub: { fontSize: 11, marginTop: 1 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  primaryBtn: { paddingVertical: 13, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  successBox: { padding: 24, alignItems: 'center', gap: 12 },
  successIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  successSub: { fontSize: 12, textAlign: 'center' },
  receiptBox: { width: '100%', padding: 12, borderRadius: 12, borderWidth: 1, gap: 6 },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between' }
});
