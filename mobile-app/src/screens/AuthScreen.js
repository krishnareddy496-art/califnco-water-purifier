import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AuthScreen() {
  const { login, registerCustomer, registerDealer, loginDemoRole } = useAuth();
  const { colors } = useTheme();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [accountType, setAccountType] = useState('customer'); // 'customer' | 'dealer'
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [tradeLicense, setTradeLicense] = useState('');
  const [city, setCity] = useState('New Delhi');

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter email and password.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (accountType === 'customer') {
        if (!name || !phone) {
          setErrorMsg('Please fill in your name and phone number.');
          setBusy(false);
          return;
        }
        await registerCustomer({ name, email, password, phone, city });
      } else {
        if (!name || !phone || !companyName || !gstNumber) {
          setErrorMsg('Dealers must fill company name, GST number, owner name, and phone.');
          setBusy(false);
          return;
        }
        await registerDealer({
          name,
          companyName,
          email,
          password,
          phone,
          gstNumber,
          tradeLicense: tradeLicense || 'TRD-2026-REG',
          city
        });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async (targetRole) => {
    setErrorMsg('');
    setBusy(true);
    try {
      await loginDemoRole(targetRole);
    } catch (err) {
      setErrorMsg(err.message || 'Demo sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Brand Header */}
      <View style={styles.logoWrap}>
        <View style={[styles.logoBox, { backgroundColor: colors.primary }]}>
          <Ionicons name="water" size={32} color="#fff" />
        </View>
        <Text style={[styles.appTitle, { color: colors.text }]}>Califnco Pure</Text>
        <Text style={[styles.appSub, { color: colors.textMuted }]}>
          Water Purifiers, Bulk Spares & Service Portal
        </Text>
      </View>

      {/* Main Card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Login vs Register tabs */}
        <View style={[styles.tabBar, { backgroundColor: colors.cardAlt }]}>
          <TouchableOpacity
            onPress={() => setMode('login')}
            style={[styles.tab, mode === 'login' && { backgroundColor: colors.card }]}
          >
            <Text style={[styles.tabText, { color: mode === 'login' ? colors.primary : colors.textMuted }]}>
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('register')}
            style={[styles.tab, mode === 'register' && { backgroundColor: colors.card }]}
          >
            <Text style={[styles.tabText, { color: mode === 'register' ? colors.primary : colors.textMuted }]}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>

        {mode === 'register' && (
          <View style={styles.roleRow}>
            <TouchableOpacity
              onPress={() => setAccountType('customer')}
              style={[
                styles.roleChip,
                {
                  borderColor: accountType === 'customer' ? colors.primary : colors.border,
                  backgroundColor: accountType === 'customer' ? colors.primarySoft : 'transparent'
                }
              ]}
            >
              <Ionicons name="person-outline" size={16} color={accountType === 'customer' ? colors.primary : colors.textMuted} />
              <Text style={{ fontWeight: '700', fontSize: 12, color: accountType === 'customer' ? colors.primary : colors.textMuted }}>
                Customer
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setAccountType('dealer')}
              style={[
                styles.roleChip,
                {
                  borderColor: accountType === 'dealer' ? colors.dealerAccent : colors.border,
                  backgroundColor: accountType === 'dealer' ? colors.dealerSoft : 'transparent'
                }
              ]}
            >
              <Ionicons name="briefcase-outline" size={16} color={accountType === 'dealer' ? '#d97706' : colors.textMuted} />
              <Text style={{ fontWeight: '700', fontSize: 12, color: accountType === 'dealer' ? '#b45309' : colors.textMuted }}>
                Dealer (Wholesale)
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {errorMsg ? (
          <View style={[styles.errBox, { backgroundColor: colors.dangerSoft }]}>
            <Text style={{ color: colors.danger, fontSize: 12, fontWeight: '600' }}>{errorMsg}</Text>
          </View>
        ) : null}

        {mode === 'register' && (
          <>
            <TextInput
              placeholder="Full Name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
            <TextInput
              placeholder="Phone (+91 ...)"
              placeholderTextColor={colors.textMuted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
          </>
        )}

        {mode === 'register' && accountType === 'dealer' && (
          <>
            <TextInput
              placeholder="Business / Company Name"
              placeholderTextColor={colors.textMuted}
              value={companyName}
              onChangeText={setCompanyName}
              style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
            <TextInput
              placeholder="GST Number (e.g. 07AAAAA0000A1Z5)"
              placeholderTextColor={colors.textMuted}
              value={gstNumber}
              onChangeText={setGstNumber}
              autoCapitalize="characters"
              style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
            <TextInput
              placeholder="City"
              placeholderTextColor={colors.textMuted}
              value={city}
              onChangeText={setCity}
              style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
            />
          </>
        )}

        <TextInput
          placeholder="Email Address"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
        />
        <TextInput
          placeholder="Password (min 6 characters)"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={[styles.input, { backgroundColor: colors.cardAlt, color: colors.text, borderColor: colors.border }]}
        />

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={busy}
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}
        >
          {busy ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'login' ? 'Sign In with Firebase' : accountType === 'dealer' ? 'Submit Dealer Application' : 'Create Customer Account'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Instant Firebase Demo Accounts */}
      <View style={[styles.demoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.demoTitle, { color: colors.text }]}>Quick Firebase Demo Sign-In</Text>
        <Text style={[styles.demoSub, { color: colors.textMuted }]}>
          Logs into real Firebase Auth & Firestore accounts for instant testing:
        </Text>
        <View style={styles.demoBtnRow}>
          <TouchableOpacity
            onPress={() => handleDemoLogin('customer')}
            disabled={busy}
            style={[styles.demoBtn, { backgroundColor: colors.primarySoft }]}
          >
            <Ionicons name="person" size={15} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>Demo Customer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleDemoLogin('dealer')}
            disabled={busy}
            style={[styles.demoBtn, { backgroundColor: colors.dealerSoft }]}
          >
            <Ionicons name="briefcase" size={15} color="#b45309" />
            <Text style={{ color: '#b45309', fontWeight: '800', fontSize: 12 }}>Demo Dealer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  logoWrap: { alignItems: 'center', marginBottom: 22 },
  logoBox: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  appTitle: { fontSize: 24, fontWeight: '800' },
  appSub: { fontSize: 12, marginTop: 4, textAlign: 'center' },
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 10 },
  tabBar: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 4 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  tabText: { fontSize: 13, fontWeight: '700' },
  roleRow: { flexDirection: 'row', gap: 8 },
  roleChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5
  },
  errBox: { padding: 10, borderRadius: 10 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 13 },
  submitBtn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  demoBox: { marginTop: 18, borderRadius: 16, borderWidth: 1, padding: 14 },
  demoTitle: { fontSize: 13, fontWeight: '800' },
  demoSub: { fontSize: 11, marginTop: 2, marginBottom: 10 },
  demoBtnRow: { flexDirection: 'row', gap: 10 },
  demoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10
  }
});
