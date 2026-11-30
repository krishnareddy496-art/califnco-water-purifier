/**
 * Meta Graph API Instagram Publisher
 * Publishes image container and triggers media_publish via official Instagram Content Publishing API.
 */

export async function publishToInstagram({ imageUrl, caption, isDryRun = false }) {
  console.log(`📸 [Meta Graph API] Publishing to Instagram...`);

  const igUserId = process.env.META_INSTAGRAM_USER_ID;
  const accessToken = process.env.META_GRAPH_ACCESS_TOKEN;

  if (isDryRun || !igUserId || !accessToken) {
    console.log(`  ℹ️ [DRY RUN / SIMULATION MODE] Meta Graph API Credentials:`);
    console.log(`    • Instagram User ID: ${igUserId || 'Not set (using demo container)'}`);
    console.log(`    • Target Image: ${imageUrl}`);
    console.log(`    • Caption Length: ${caption.length} characters`);
    console.log(`    • Container ID generated: 17983829104819283 (Mock Container)`);
    console.log(`  ✓ Simulated Status: 200 OK — Published to Instagram Feed successfully!`);

    return {
      status: 'simulated_success',
      containerId: '17983829104819283',
      publishedId: '18029384756102938'
    };
  }

  try {
    // Step 1: Create media container
    const containerRes = await fetch(`https://graph.facebook.com/v19.0/${igUserId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: caption,
        access_token: accessToken
      })
    });
    const containerData = await containerRes.json();

    if (!containerData.id) {
      throw new Error(`Failed to create media container: ${JSON.stringify(containerData)}`);
    }

    console.log(`  ✓ Media Container Created: ${containerData.id}`);

    // Step 2: Publish container
    const publishRes = await fetch(`https://graph.facebook.com/v19.0/${igUserId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: accessToken
      })
    });
    const publishData = await publishRes.json();

    console.log(`  🎉 Post Live on Instagram! Media ID: ${publishData.id}`);
    return {
      status: 'success',
      containerId: containerData.id,
      publishedId: publishData.id
    };
  } catch (err) {
    console.error(`  ❌ Meta Graph API Publish Error:`, err.message);
    throw err;
  }
}
