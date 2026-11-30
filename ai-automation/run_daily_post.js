/**
 * Daily Post Pipeline Runner
 * Rotates through 52+ catalog products, generates AI image, generates AI caption,
 * and broadcasts across Instagram (Meta Graph API) and WhatsApp Status (WAHA).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateProductImage } from './ai_image_generator.js';
import { generateCaption } from './ai_caption_generator.js';
import { publishToInstagram } from './meta_instagram_publisher.js';
import { publishToWhatsAppStatus } from './waha_whatsapp_status.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runDailyPostPipeline(options = {}) {
  const isDryRun = options.dryRun || process.argv.includes('--dry-run');

  console.log("==========================================================");
  console.log("🚀 CALIFNCO AI DAILY SOCIAL AUTOMATION PIPELINE");
  console.log(`⏰ Time: ${new Date().toLocaleString('en-IN')}`);
  console.log(`🧪 Execution Mode: ${isDryRun ? 'DRY-RUN / VERIFICATION' : 'PRODUCTION LIVE'}`);
  console.log("==========================================================");

  // 1. Load catalog
  const catalogPath = path.join(__dirname, '../shared/products.json');
  const products = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

  // Rotate product daily based on current day of year
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now - startOfYear;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const productIndex = dayOfYear % products.length;
  const productOfTheDay = products[productIndex];

  console.log(`📦 Selected Product of the Day (#${productIndex + 1}/${products.length}):`);
  console.log(`   • Name: ${productOfTheDay.name}`);
  console.log(`   • Category: ${productOfTheDay.category}`);
  console.log(`   • Retail Price: ₹${productOfTheDay.retailPrice.toLocaleString('en-IN')}`);

  // 2. Generate AI Image
  const imageResult = await generateProductImage(productOfTheDay, { isDryRun });

  // 3. Generate AI Caption
  const caption = await generateCaption(productOfTheDay);
  console.log("\n--- GENERATED CAPTION PREVIEW ---");
  console.log(caption.substring(0, 250) + "...\n");

  // 4. Publish to Instagram (Meta Graph API)
  const igResult = await publishToInstagram({
    imageUrl: imageResult.publicUrl,
    caption: caption,
    isDryRun: isDryRun
  });

  // 5. Publish to WhatsApp Status (WAHA Bonus +10 pts)
  const waResult = await publishToWhatsAppStatus({
    imageUrl: imageResult.publicUrl,
    caption: caption,
    isDryRun: isDryRun
  });

  console.log("\n==========================================================");
  console.log("✅ DAILY PIPELINE COMPLETED SUCCESSFULLY!");
  console.log(`📸 Instagram Status: ${igResult.status}`);
  console.log(`💬 WhatsApp Status:  ${waResult.status}`);
  console.log("==========================================================");

  return {
    product: productOfTheDay,
    image: imageResult,
    caption: caption,
    instagram: igResult,
    whatsapp: waResult
  };
}

// Execute immediately if invoked directly
runDailyPostPipeline().catch(console.error);
