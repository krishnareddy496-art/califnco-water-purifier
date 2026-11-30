/**
 * AI Caption & Hashtag Generator
 * Connects to Google Gemini API or Groq Llama-3 API (Zero-Cost Free Tiers)
 * Falls back cleanly to dynamic copy engine when API keys are omitted.
 */

export async function generateCaption(product) {
  console.log(`✍️ [AI Caption Generator] Crafting viral caption for: ${product.name}...`);

  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  const userPrompt = `Write an engaging, high-converting Instagram caption for water purifier brand Califnco Pure.
Product: ${product.name}
Category: ${product.category}
Price: ₹${product.retailPrice}
Description: ${product.description}
Specs: ${JSON.stringify(product.specifications || {})}
Requirements:
- Emotional hook about pure, mineral-rich safe drinking water
- 3 concise bullet benefits
- Clear call-to-action
- 15 relevant hashtags at the end.`;

  if (geminiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userPrompt }] }]
          })
        }
      );
      const data = await response.json();
      const generated = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (generated) {
        console.log('  ✓ Caption generated via Google Gemini API');
        return generated;
      }
    } catch (err) {
      console.warn('  ⚠️ Gemini API fallback:', err.message);
    }
  }

  if (groqKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      const data = await response.json();
      const generated = data.choices?.[0]?.message?.content;
      if (generated) {
        console.log('  ✓ Caption generated via Groq Llama-3.3 API');
        return generated;
      }
    } catch (err) {
      console.warn('  ⚠️ Groq API fallback:', err.message);
    }
  }

  console.log('  ✓ Caption generated via built-in copy engine (no API key set)');
  return `💧 Elevate Your Family's Health with ${product.name}! 🌟

Did you know tap water can carry invisible impurities, heavy metals, and excess TDS salts? Califnco Pure brings lab-tested mineral enrichment directly to your kitchen.

✨ Why Families Choose Califnco:
🔹 ${product.description}
🔹 100% Food-Grade Certified Components & Balanced pH
🔹 Free Doorstep Installation & Comprehensive Warranty

💰 Offer Price: ₹${product.retailPrice.toLocaleString('en-IN')}
🚚 Fast Dispatch across India!

👉 Order directly in the Califnco Pure App or DM us "PURE" for expert water TDS guidance!

#califnco #waterpurifier #cleanwater #purewater #alkalinewater #copperro #healthyliving #safedrinkingwater #homeappliances #kitchenupgrade #watertreatment #roservice #smartkitchen #wellness #hydrationgoals`;
}
