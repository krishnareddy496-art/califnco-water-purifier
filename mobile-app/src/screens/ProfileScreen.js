import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Share,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen({ onNavigate }) {
  const { isDark, toggleTheme, colors } = useTheme();
  const { profile, role, isDealer, loginDemoRole, logout } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(true);

  const referralCode = profile?.referralCode || 'CALIFNCO50';

  const handleShareReferral = async () => {
    try {
      await Share.share({
        message: `Get pure alkaline mineral water with Califnco Pure! Use my referral code ${referralCode} to get ₹500 off your first RO Purifier or Filter Kit.`
      });
    } catch {}
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Account & Preferences</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 30 }}>
        {/* User Info */}
        <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.primary }}>
              {(profile?.name || 'U')[0].toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{profile?.name}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>{profile?.email}</Text>
            <View style={[styles.roleBadge, { backgroundColor: isDealer ? colors.dealerSoft : colors.primarySoft }]}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: isDealer ? '#b45309' : colors.primary }}>
                ROLE: {role.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Role Quick Switch for Live Demo */}
        <View style={[styles.switchCard, { backgroundColor: '#0f172a' }]}>
          <Text style={{ color: '#38bdf8', fontSize: 12, fontWeight: '800' }}>Role Switch (Firebase Auth)</Text>
          <Text style={{ color: '#cbd5e1', fontSize: 11, marginTop: 3, marginBottom: 10 }}>
            Instantly test Retail Customer vs Wholesale Dealer pricing and bulk ordering:
          </Text>
          <TouchableOpacity
            onPress={() => loginDemoRole(isDealer ? 'customer' : 'dealer')}
            style={[styles.switchBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="swap-horizontal" size={16} color="#fff" />
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>
              Switch to {isDealer ? 'Demo Customer Account' : 'Demo Wholesale Dealer'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Referral Bonus (+5 pts) */}
        <View style={[styles.refCard, { backgroundColor: colors.dealerSoft, borderColor: colors.dealerAccent }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="gift" size={18} color={isDark ? '#fbbf24' : '#d97706'} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: isDark ? '#fef3c7' : '#78350f' }}>
              Refer & Earn ₹500 Voucher
            </Text>
          </View>
          <Text style={{ fontSize: 11, color: isDark ? '#fde68a' : '#78350f', marginTop: 4 }}>
            Share your code with friends. You both earn ₹500 off any RO purifier or filter kit!
          </Text>
          <View style={[styles.refCodeRow, { backgroundColor: isDark ? '#0f172a' : '#ffffff' }]}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: isDark ? '#fbbf24' : '#92400e', letterSpacing: 1 }}>
              {referralCode}
            </Text>
            <TouchableOpacity onPress={handleShareReferral} style={styles.shareBtn}>
              <Ionicons name="share-social" size={14} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Preferences List */}
        <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.menuRow, { borderBottomColor: colors.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={isDark ? '#38bdf8' : '#f59e0b'} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>Dark Mode</Text>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>

          <View style={[styles.menuRow, { borderBottomColor: colors.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="notifications" size={18} color={colors.primary} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>Order Push Alerts (FCM)</Text>
            </View>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} />
          </View>

          <TouchableOpacity
            onPress={() => onNavigate('orders')}
            style={[styles.menuRow, { borderBottomColor: colors.border }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="receipt-outline" size={18} color={colors.textMuted} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>My Order History</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity onPress={logout} style={styles.menuRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="log-out-outline" size={18} color={colors.danger} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.danger }}>Sign Out</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 46, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: '800' },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  roleBadge: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  switchCard: { padding: 14, borderRadius: 16 },
  switchBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10 },
  refCard: { padding: 14, borderRadius: 16, borderWidth: 1 },
  refCodeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 10
  },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#d97706', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  menuCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1 }
});
