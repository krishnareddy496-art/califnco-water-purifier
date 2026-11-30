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
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const WebView = Platform.OS !== 'web' ? require('react-native-webview').WebView : null;

export default function MapPickerModal({ visible, initialCoords, onClose, onSelectAddress }) {
  const { colors } = useTheme();
  const [coords, setCoords] = useState(initialCoords || { lat: 28.5355, lng: 77.391 });
  const [addressPreview, setAddressPreview] = useState('Tap map or Use Current GPS to pin location');
  const [resolvedAddress, setResolvedAddress] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  const reverseGeocode = async (lat, lng) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'CalifncoWaterPurifierApp/1.0' }
      });
      const data = await res.json();
      if (data && data.address) {
        const a = data.address;
        const street = [a.house_number, a.road, a.neighbourhood, a.suburb].filter(Boolean).join(', ') || data.display_name?.split(',')[0] || 'Pinned Street';
        const city = a.city || a.town || a.village || a.county || 'Noida';
        const state = a.state || 'Uttar Pradesh';
        const pincode = a.postcode || '201301';

        setAddressPreview(data.display_name || `${street}, ${city}`);
        setResolvedAddress({ street, city, state, pincode, lat, lng });
      }
    } catch {
      setAddressPreview(`Pinned coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      setResolvedAddress({
        street: `GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201301',
        lat,
        lng
      });
    }
  };

  const handleUseCurrentGps = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setAddressPreview('Location permission denied — tap on map manually.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      setCoords({ lat: latitude, lng: longitude });
      await reverseGeocode(latitude, longitude);
    } catch (err) {
      setAddressPreview('Could not read GPS: ' + err.message);
    } finally {
      setIsLocating(false);
    }
  };

  const leafletHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>html, body, #map { height: 100%; margin: 0; padding: 0; }</style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var map = L.map('map').setView([${coords.lat}, ${coords.lng}], 14);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
          }).addTo(map);
          var marker = L.marker([${coords.lat}, ${coords.lng}], { draggable: true }).addTo(map);

          function notify(lat, lng) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ lat, lng }));
            } else {
              window.parent.postMessage(JSON.stringify({ lat, lng }), '*');
            }
          }

          map.on('click', function(e) {
            marker.setLatLng(e.latlng);
            notify(e.latlng.lat, e.latlng.lng);
          });
          marker.on('dragend', function(e) {
            var pos = marker.getLatLng();
            notify(pos.lat, pos.lng);
          });
        </script>
      </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>OpenStreetMap Delivery Pin</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>Free OSM + Nominatim Geocoding</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.cardAlt }]}>
            <Ionicons name="close" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Map Canvas */}
        <View style={styles.mapWrap}>
          {Platform.OS === 'web' ? (
            <iframe
              title="OpenStreetMap Picker"
              srcDoc={leafletHtml}
              style={{ width: '100%', height: '100%', border: 0 }}
            />
          ) : (
            <WebView
              source={{
                html: leafletHtml,
                baseUrl: 'https://califnco-admin-plum.vercel.app'
              }}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              style={{ flex: 1 }}
              onMessage={(e) => {
                try {
                  const pt = JSON.parse(e.nativeEvent.data);
                  setCoords(pt);
                  reverseGeocode(pt.lat, pt.lng);
                } catch {}
              }}
            />
          )}

          <TouchableOpacity
            onPress={handleUseCurrentGps}
            disabled={isLocating}
            style={[styles.gpsFab, { backgroundColor: colors.primary }]}
          >
            {isLocating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="locate" size={16} color="#fff" />
                <Text style={styles.gpsText}>Use GPS</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Address Confirm */}
        <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <Text style={[styles.coordsText, { color: colors.primary }]}>
            Lat: {coords.lat.toFixed(4)}° N · Lng: {coords.lng.toFixed(4)}° E
          </Text>
          <Text style={[styles.addrPreview, { color: colors.text }]} numberOfLines={2}>
            {addressPreview}
          </Text>

          <TouchableOpacity
            onPress={() => {
              onSelectAddress(
                resolvedAddress || {
                  street: `Pinned Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
                  city: 'Noida',
                  state: 'Uttar Pradesh',
                  pincode: '201301',
                  lat: coords.lat,
                  lng: coords.lng
                }
              );
              onClose();
            }}
            style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.confirmText}>Confirm Delivery Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1
  },
  title: { fontSize: 16, fontWeight: '800' },
  sub: { fontSize: 11, marginTop: 2 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  mapWrap: { flex: 1, position: 'relative' },
  gpsFab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 4
  },
  gpsText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  footer: { padding: 16, borderTopWidth: 1, gap: 8 },
  coordsText: { fontSize: 11, fontWeight: '700' },
  addrPreview: { fontSize: 13, fontWeight: '600' },
  confirmBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  confirmText: { color: '#fff', fontSize: 14, fontWeight: '800' }
});
