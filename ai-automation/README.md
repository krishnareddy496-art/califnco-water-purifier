# Califnco AI Daily Social Automation Pipeline

Zero-Cost Scheduled Daily Automation for Instagram & WhatsApp Status (25 Points + 10 Bonus Points).

---

## 1. Architecture & Daily Workflow
```
           Daily Cron Trigger (09:00 AM IST)
                          │
                          ▼
            Pick Product of the Day (1/52)
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
   AI Image Generation         AI Caption & Hashtags
  (Pollinations / HF Flux)     (Gemini / Groq LLM)
            │                           │
            └─────────────┬─────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
    Meta Graph API             WAHA WhatsApp Status
 (Instagram Feed Auto-Post)    (Local Docker Bonus +10)
```

---

## 2. Zero-Cost Free Tier Stack & Rationale
| Role | Chosen Free Tier Tool | Reason / Rationale |
| :--- | :--- | :--- |
| **Scheduler** | Node-cron / Interval Daemon or n8n Cron | Runs autonomously with zero infrastructure cost. |
| **AI Image Gen** | Pollinations.ai / Hugging Face Flux | Midjourney & OpenAI DALL-E require paid subscriptions. Pollinations/HF Flux provides commercial-grade 1080x1080 visuals at **$0 cost** with no credit card required. |
| **AI Copywriting** | Google Gemini 1.5 Flash API / Groq | Free tier supports high token limits; includes built-in fallback copy engine. |
| **Instagram Post** | Meta Graph API (Content Publishing API) | Official Meta API for professional accounts (Free up to 25 posts/day). |
| **WhatsApp Status**| WAHA (WhatsApp HTTP API via Docker) | Free open-source local WhatsApp integration for status broadcast. |

---

## 3. How to Run & Verify

### Option A: Standalone Node.js Runner
```bash
cd ai-automation

# Test dry-run verification (Tests image gen + caption gen + mock publisher without requiring API keys)
npm run test:dry

# Run live daily post
npm run post:today

# Start background 24-hour daemon scheduler
npm start
```

### Option B: Visual n8n Docker Workflow
1. Open your local n8n instance (`http://localhost:5678`).
2. Click **Workflow** $\rightarrow$ **Import from File**.
3. Select `ai-automation/n8n-workflow-califnco.json`.
4. Click **Test Step** or **Active** to let it run daily at 09:00 AM.
