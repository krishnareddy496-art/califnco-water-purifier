/**
 * AI Product Image Generator
 * Supports:
 * 1. Hugging Face Inference API (FLUX.1-schnell) + ImgBB public upload (when HF_TOKEN + IMGBB_API_KEY are set)
 * 2. Pollinations.ai FLUX endpoint (100% free, zero-API-key fallback)
 * Downloads the generated image to `generated_posts/` for local preview & verification.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function generateProductImage(product, options = {}) {
  const isDryRun = options.isDryRun || false;
  console.log(`🎨 [AI Image Generator] Crafting visual for: ${product.name}...`);

  const rawPrompt = `Ultra luxury commercial advertising photograph of ${product.name}, ${product.description}. Placed on a modern minimalist kitchen marble countertop, soft volumetric morning daylight, crystal clear pure water droplets pouring into an elegant glass, 8k resolution, studio product photography`;
  const encodedPrompt = encodeURIComponent(rawPrompt);

  const outputDir = path.join(__dirname, 'generated_posts');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const localFilePath = path.join(outputDir, `post_${product.id}_${timestamp}.jpg`);

  const hfToken = process.env.HF_TOKEN;
  const imgbbKey = process.env.IMGBB_API_KEY;

  // Path 1: Hugging Face Inference API -> Save Locally -> Upload to ImgBB (Free Public URL)
  if (hfToken && !isDryRun) {
    try {
      const hfRes = await fetch('https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${hfToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ inputs: rawPrompt })
      });

      if (hfRes.ok) {
        const buffer = Buffer.from(await hfRes.arrayBuffer());
        fs.writeFileSync(localFilePath, buffer);
        console.log(`  ✓ Saved Hugging Face FLUX image locally: ${localFilePath}`);

        if (imgbbKey) {
          const form = new FormData();
          form.append('image', buffer.toString('base64'));
          const upRes = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, {
            method: 'POST',
            body: form
          });
          const upJson = await upRes.json();
          if (upJson?.data?.url) {
            console.log(`  ✓ Uploaded to ImgBB public CDN: ${upJson.data.url}`);
            return {
              provider: 'HuggingFace+ImgBB',
              publicUrl: upJson.data.url,
              localPath: localFilePath,
              promptDecoded: rawPrompt
            };
          }
        }
      }
    } catch (err) {
      console.warn('  ⚠️ Hugging Face image gen fallback to Pollinations:', err.message);
    }
  }

  // Path 2: Pollinations.ai FLUX (Free, public HTTPS URL ready for Meta Graph API)
  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1080&height=1080&nologo=true&model=flux`;

  if (!isDryRun) {
    try {
      const imgRes = await fetch(pollinationsUrl);
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(localFilePath, buf);
        console.log(`  ✓ Downloaded AI visual locally: ${localFilePath}`);
      }
    } catch (err) {
      console.warn('  ⚠️ Could not cache Pollinations image locally:', err.message);
    }
  }

  console.log(`  ✓ Generated Image Public URL: ${pollinationsUrl}`);
  return {
    provider: 'Pollinations.ai',
    publicUrl: pollinationsUrl,
    localPath: localFilePath,
    promptDecoded: rawPrompt
  };
}
