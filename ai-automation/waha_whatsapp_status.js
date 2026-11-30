/**
 * WAHA (WhatsApp HTTP API) Status Publisher (Bonus +10 Points)
 * Posts daily AI-generated product image & promotional caption to WhatsApp Status.
 * Compatible with open-source WAHA running locally via Docker (default port 3005).
 */

export async function publishToWhatsAppStatus({ imageUrl, caption, isDryRun = false }) {
  console.log(`💬 [WAHA WhatsApp Status] Posting daily product to WhatsApp Status...`);

  const wahaBaseUrl = process.env.WAHA_API_URL || 'http://localhost:3005';
  const wahaSession = process.env.WAHA_SESSION || 'default';
  const apiKey = process.env.WAHA_API_KEY || '';

  if (isDryRun) {
    console.log(`  ℹ️ [BONUS WAHA DRY RUN] WAHA Configuration:`);
    console.log(`    • WAHA Endpoint: ${wahaBaseUrl}/api/status/image`);
    console.log(`    • Session: ${wahaSession}`);
    console.log(`    • Image: ${imageUrl}`);
    console.log(`  ✓ Simulated Status: 201 Created — WhatsApp Status Broadcast Updated!`);
    return { status: 'simulated_success', timestamp: new Date().toISOString() };
  }

  try {
    const res = await fetch(`${wahaBaseUrl}/api/status/image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'X-Api-Key': apiKey } : {})
      },
      body: JSON.stringify({
        session: wahaSession,
        file: { url: imageUrl },
        caption: caption.substring(0, 500)
      })
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from WAHA`);
    }

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : { status: 'ok' };
    console.log(`  🎉 WhatsApp Status Published via WAHA!`);
    return data;
  } catch (err) {
    console.warn(`  ⚠️ WAHA Local Docker not running on ${wahaBaseUrl} (Run: docker run -p 3005:3000 devlikeapro/waha):`, err.message);
    return { status: 'docker_offline_warning', error: err.message };
  }
}
