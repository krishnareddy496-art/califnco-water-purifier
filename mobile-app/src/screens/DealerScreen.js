import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function DealerScreen({ onNavigate }) {
  const { isDark, colors } = useTheme();
  const { profile, dealerStatus, isApprovedDealer } = useAuth();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Dealer Banner */}
      <View style={styles.topBanner}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>WHOLESALE PARTNER HUB</Text>
        </View>
        <Text style={styles.companyName}>{profile?.companyName || profile?.name || 'Authorized Dealer'}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 30 }}>
        {/* Live Verification Card (Updates instantly when Admin Approves/Rejects) */}
        <View
          style={[
            styles.statusCard,
            {
              backgroundColor: isApprovedDealer
                ? colors.successSoft
                : dealerStatus === 'rejected'
                ? colors.dangerSoft
                : colors.dealerSoft,
              borderColor: isApprovedDealer ? colors.success : dealerStatus === 'rejected' ? colors.danger : colors.dealerAccent
            }
          ]}
        >
          <Ionicons
            name={isApprovedDealer ? 'checkmark-circle' : dealerStatus === 'rejected' ? 'close-circle' : 'time'}
            size={24}
            color={isApprovedDealer ? '#059669' : dealerStatus === 'rejected' ? '#dc2626' : '#d97706'}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: isDark ? '#f8fafc' : '#0f172a' }}>
              {isApprovedDealer
                ? 'Verified Wholesale Dealer Active'
                : dealerStatus === 'rejected'
                ? 'Application Declined'
                : 'Pending Admin Verification'}
            </Text>
            <Text style={{ fontSize: 11, color: isDark ? '#cbd5e1' : '#334155', marginTop: 2 }}>
              {isApprovedDealer
                ? 'All 52 products show wholesale factory rates with MOQ bulk ordering unlocked.'
                : dealerStatus === 'rejected'
                ? 'Please contact Califnco partner support regarding your GST verification.'
                : 'Waiting for Admin approval in the Califnco Operations Portal. Pricing unlocks automatically once approved.'}
            </Text>
          </View>
        </View>

        {/* Perks */}
        <View style={styles.perksRow}>
          {[
            { icon: 'pricetag', title: 'Up to 45%', sub: 'Dealer Margin' },
            { icon: 'document-text', title: 'GST Input', sub: 'Tax Invoicing' },
            { icon: 'flash', title: '24h Dispatch', sub: 'Bulk Freight' }
          ].map((pk) => (
            <View
              key={pk.title}
              style={[styles.perkCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name={pk.icon} size={20} color="#d97706" />
              <Text style={{ fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 6 }}>{pk.title}</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted }}>{pk.sub}</Text>
            </View>
          ))}
        </View>

        {/* Registered GST Credentials */}
        <View style={[styles.credCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.credHeader, { color: colors.textMuted }]}>BUSINESS CREDENTIALS</Text>
          {[
            ['Authorized Owner', profile?.name],
            ['GST Number', profile?.gstNumber || '07AAAAA0000A1Z5'],
            ['Trade License', profile?.tradeLicense || 'TRD-DEL-8921'],
            ['Phone', profile?.phone],
            ['City', `${profile?.city || 'New Delhi'}, ${profile?.state || 'Delhi'}`]
          ].map(([k, v]) => (
            <View key={k} style={[styles.credRow, { borderBottomColor: colors.border }]}>
              <Text style={{ fontSize: 12, color: colors.textMuted }}>{k}</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.text }}>{v || 'N/A'}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => onNavigate('catalog')}
          style={[styles.ctaBtn, { backgroundColor: '#f59e0b' }]}
        >
          <Text style={{ color: '#0f172a', fontSize: 13, fontWeight: '800' }}>
            {isApprovedDealer ? 'Place Wholesale Bulk Order →' : 'Preview 52-Item Catalog →'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBanner: { backgroundColor: '#f59e0b', paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#0f172a', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { color: '#fbbf24', fontSize: 10, fontWeight: '800' },
  companyName: { color: '#0f172a', fontSize: 20, fontWeight: '800', marginTop: 6 },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1 },
  perksRow: { flexDirection: 'row', gap: 8 },
  perkCard: { flex: 1, alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1 },
  credCard: { borderRadius: 16, borderWidth: 1, padding: 14 },
  credHeader: { fontSize: 10, fontWeight: '800', marginBottom: 6 },
  credRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1 },
  ctaBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' }
});
