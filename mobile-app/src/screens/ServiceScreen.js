import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { firestoreService } from '../services/firestoreService';

const SERVICE_TYPES = [
  'Filter Replacement',
  'Installation',
  'Repair / Breakdown',
  'Annual Maintenance (AMC)'
];

export default function ServiceScreen() {
  const { colors } = useTheme();
  const { user, profile } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [serviceType, setServiceType] = useState('Filter Replacement');
  const [purifierModel, setPurifierModel] = useState('AquaShield Copper Maxx RO');
  const [preferredDate, setPreferredDate] = useState('2026-12-02');
  const [address, setAddress] = useState(`${profile?.address || 'Sector 62'}, ${profile?.city || 'Noida'}`);
  const [issueDescription, setIssueDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const unsub = firestoreService.subscribeUserServices(user?.uid, setTickets);
    return unsub;
  }, [user?.uid]);

  const handleBook = async () => {
    if (!purifierModel || !address) return;
    setSubmitting(true);
    setSuccessMsg('');
    try {
      const ticket = await firestoreService.bookService({
        customerId: user?.uid || 'guest',
        customerName: profile?.name || 'Customer',
        customerPhone: profile?.phone || '+91 98765 43210',
        serviceType,
        purifierModel,
        preferredDate,
        address,
        issueDescription
      });
      setIssueDescription('');
      setSuccessMsg(`Ticket ${ticket.id} synced to Admin Service Desk!`);
    } catch (err) {
      alert('Failed to book service: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Califnco Service Desk</Text>
        <Text style={{ fontSize: 11, color: colors.textMuted }}>
          Book certified technician installation, filter change, or AMC
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 30 }}>
        {successMsg ? (
          <View style={[styles.alert, { backgroundColor: colors.successSoft }]}>
            <Ionicons name="checkmark-circle" size={18} color="#059669" />
            <Text style={{ color: '#065f46', fontSize: 12, fontWeight: '700', flex: 1 }}>
              {successMsg}
            </Text>
          </View>
        ) : null}

        {/* Booking Card */}
        <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Select Service Type</Text>
          <View style={styles.typeGrid}>
            {SERVICE_TYPES.map((t) => {
              const active = serviceType === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setServiceType(t)}
                  style={[
                    styles.typeChip,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primarySoft : colors.cardAlt
                    }
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: active ? colors.primary : colors.text }}>
                    {t}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Purifier Model</Text>
          <TextInput
            value={purifierModel}
            onChangeText={setPurifierModel}
            placeholder="e.g. AquaShield Copper Maxx RO"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
          />

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Preferred Date</Text>
          <TextInput
            value={preferredDate}
            onChangeText={setPreferredDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
          />

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Service Address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Full service address"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
          />

          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Issue Description (Optional)</Text>
          <TextInput
            value={issueDescription}
            onChangeText={setIssueDescription}
            placeholder="Describe low flow, TDS taste, leakage..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={2}
            style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border, minHeight: 60 }]}
          />

          <TouchableOpacity
            onPress={handleBook}
            disabled={submitting}
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitText}>Schedule Technician Visit</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Active Tickets */}
        <Text style={[styles.sectionLabel, { color: colors.text, fontSize: 13 }]}>
          Your Service Tickets ({tickets.length})
        </Text>

        {tickets.map((t) => (
          <View
            key={t.id}
            style={[styles.ticketCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textMuted }}>{t.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: colors.primarySoft }]}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primary }}>
                  {(t.status || 'open').replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text }}>{t.serviceType}</Text>
            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>{t.purifierModel}</Text>
            <View style={[styles.techBox, { backgroundColor: colors.cardAlt }]}>
              <Text style={{ fontSize: 11, color: colors.textMuted }}>
                Preferred Date: <Text style={{ fontWeight: '700', color: colors.text }}>{t.preferredDate}</Text>
              </Text>
              <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
                Assigned Engineer:{' '}
                <Text style={{ fontWeight: '700', color: t.assignedTechnician ? colors.success : colors.text }}>
                  {t.assignedTechnician || 'Awaiting Admin Dispatch...'}
                </Text>
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 46, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 2 },
  title: { fontSize: 18, fontWeight: '800' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12 },
  formCard: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 8 },
  sectionLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', marginTop: 4 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12 },
  submitBtn: { marginTop: 6, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  ticketCard: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 4 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  techBox: { marginTop: 6, padding: 10, borderRadius: 10 }
});
