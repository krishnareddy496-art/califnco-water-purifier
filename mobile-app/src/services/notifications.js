/**
 * Notifications Service (EmailJS + TextBee SMS + Expo Push / Local Alerts)
 * Uses free-tier REST endpoints when configured via EXPO_PUBLIC_* env vars,
 * with structured feedback when running in test mode.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function triggerLocalPushNotification(title, body) {
  try {
    if (Platform.OS === 'web') return;
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch (err) {
    console.log('Local notification skipped:', err.message);
  }
}

export async function sendOrderEmailAlert({ toEmail, customerName, orderId, totalAmount }) {
  const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    return {
      channel: 'EmailJS',
      status: 'simulated',
      detail: `Email confirmation queued for ${toEmail} (Order ${orderId})`
    };
  }

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: toEmail,
          customer_name: customerName,
          order_id: orderId,
          total_amount: `₹${totalAmount.toLocaleString('en-IN')}`
        }
      })
    });
    return { channel: 'EmailJS', status: res.ok ? 'sent' : 'failed' };
  } catch (err) {
    return { channel: 'EmailJS', status: 'error', detail: err.message };
  }
}

export async function sendSmsAlert({ phone, message }) {
  const apiKey = process.env.EXPO_PUBLIC_TEXTBEE_API_KEY;
  const deviceId = process.env.EXPO_PUBLIC_TEXTBEE_DEVICE_ID;

  if (!apiKey || !deviceId) {
    return {
      channel: 'TextBee SMS',
      status: 'simulated',
      detail: `SMS queued for ${phone}: "${message}"`
    };
  }

  try {
    const res = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/send-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify({
        recipients: [phone],
        message
      })
    });
    return { channel: 'TextBee SMS', status: res.ok ? 'sent' : 'failed' };
  } catch (err) {
    return { channel: 'TextBee SMS', status: 'error', detail: err.message };
  }
}
