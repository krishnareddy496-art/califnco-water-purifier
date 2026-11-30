/**
 * Zero-Dependency Cloud Firestore REST API Seeder for Califnco Platform
 * Populates Firestore project `califnco-water-purifier-2e361` with:
 * - 52+ catalog products
 * - Initial realistic orders, dealer applications, and service tickets
 *
 * Usage:
 *   node shared/seed-firestore.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { firebaseConfig } from "./firebaseConfig.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;

// Convert plain JS value to Firestore REST Value object
function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    fields[k] = toFirestoreValue(v);
  }
  return { fields };
}

async function upsertDoc(collectionName, docId, data) {
  const url = `${BASE_URL}/${collectionName}/${encodeURIComponent(docId)}?key=${firebaseConfig.apiKey}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toFirestoreFields(data))
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore write failed (${collectionName}/${docId}): ${res.status} ${errText}`);
  }
  return res.json();
}

async function seedDatabase() {
  console.log(`🌊 Seeding Cloud Firestore (${firebaseConfig.projectId})...`);

  const rawProducts = fs.readFileSync(path.join(__dirname, "products.json"), "utf8");
  const products = JSON.parse(rawProducts);

  console.log(`📦 Uploading ${products.length} products...`);
  // Upload in batches of 10 concurrently for speed
  for (let i = 0; i < products.length; i += 10) {
    const batch = products.slice(i, i + 10);
    await Promise.all(
      batch.map(async (product) => {
        await upsertDoc("products", product.id, {
          ...product,
          createdAt: new Date().toISOString()
        });
      })
    );
    console.log(`  ✓ Seeded products ${i + 1}..${Math.min(i + 10, products.length)}`);
  }

  // Seed initial demo orders so Admin & App have live starting records
  const sampleOrders = [
    {
      id: "ORD-2026-901",
      customerId: "demo-cust-rahul",
      customerName: "Rahul Sharma",
      customerPhone: "+91 98765 43210",
      customerEmail: "rahul.s@example.com",
      role: "customer",
      items: [
        {
          productId: "pur-001",
          name: "AquaShield Copper Maxx RO+UV+UF",
          price: 14999,
          quantity: 1,
          imageUrl: products[0]?.imageUrl || ""
        }
      ],
      totalAmount: 14999,
      paymentMethod: "Razorpay Test Mode",
      paymentStatus: "paid",
      razorpayPaymentId: "pay_test_Rz99381kLA",
      shippingAddress: {
        street: "B-402, Green Valley Apts, Sector 62",
        city: "Noida",
        state: "Uttar Pradesh",
        pincode: "201301",
        lat: 28.6279,
        lng: 77.3649
      },
      orderStatus: "processing",
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: "ORD-2026-902",
      customerId: "demo-dlr-apex",
      customerName: "Apex Water Solutions (Anil Mehta)",
      customerPhone: "+91 98220 11223",
      customerEmail: "dealers@apexwatersolutions.in",
      role: "dealer",
      items: [
        {
          productId: "flt-001",
          name: "Califnco Gold 80 GPD Thin-Film RO Membrane",
          price: 720,
          quantity: 20,
          imageUrl: products.find((p) => p.id === "flt-001")?.imageUrl || ""
        },
        {
          productId: "pmp-001",
          name: "Califnco High-Torque 75 GPD RO Booster Pump",
          price: 1050,
          quantity: 10,
          imageUrl: products.find((p) => p.id === "pmp-001")?.imageUrl || ""
        }
      ],
      totalAmount: 24900,
      paymentMethod: "Razorpay Test Mode",
      paymentStatus: "paid",
      razorpayPaymentId: "pay_test_DealerBulk482",
      shippingAddress: {
        street: "Shop 14, Commercial Complex, MG Road",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411001",
        lat: 18.5204,
        lng: 73.8567
      },
      orderStatus: "confirmed",
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
    }
  ];

  for (const order of sampleOrders) {
    await upsertDoc("orders", order.id, order);
  }
  console.log(`  ✓ Seeded ${sampleOrders.length} initial orders`);

  // Seed initial dealer applications
  const sampleDealers = [
    {
      id: "DLR-101",
      userId: "demo-dlr-bluedrop",
      companyName: "BlueDrop Enterprise",
      ownerName: "Vikas Aggarwal",
      phone: "+91 97110 55443",
      email: "vikas@bluedrop.co.in",
      gstNumber: "07AAAAA0000A1Z5",
      tradeLicense: "TRD-DEL-8921",
      city: "New Delhi",
      state: "Delhi",
      status: "pending",
      submittedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: "DLR-102",
      userId: "demo-dlr-aquacare",
      companyName: "AquaCare Spares & Services",
      ownerName: "Sunil Patil",
      phone: "+91 98334 77889",
      email: "sunil@aquacarespares.com",
      gstNumber: "27BBBPP1122C1Z4",
      tradeLicense: "MUM-PUN-3301",
      city: "Navi Mumbai",
      state: "Maharashtra",
      status: "approved",
      submittedAt: new Date(Date.now() - 86400000 * 3).toISOString()
    }
  ];

  for (const dealer of sampleDealers) {
    await upsertDoc("dealer_applications", dealer.id, dealer);
  }
  console.log(`  ✓ Seeded ${sampleDealers.length} dealer applications`);

  // Seed initial service requests
  const sampleServices = [
    {
      id: "SRV-501",
      customerId: "demo-cust-pooja",
      customerName: "Pooja Verma",
      customerPhone: "+91 99887 66554",
      serviceType: "Filter Replacement",
      purifierModel: "AquaShield Copper Maxx RO",
      address: "Flat 12B, Palm Grove, Whitefield, Bengaluru",
      preferredDate: "2026-12-02",
      issueDescription: "Water taste has slightly changed after 1 year of usage. Needs filter replacement.",
      status: "open",
      assignedTechnician: null,
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: "SRV-502",
      customerId: "demo-cust-karan",
      customerName: "Karan Johar",
      customerPhone: "+91 98112 33445",
      serviceType: "Installation",
      purifierModel: "HydroPure Slimline Under-Sink RO",
      address: "House 45, Sector 15, Gurugram",
      preferredDate: "2026-12-01",
      issueDescription: "Unboxing and under-sink plumbing tap connection needed.",
      status: "assigned",
      assignedTechnician: "Ramesh Kumar (Tech #4)",
      createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
    }
  ];

  for (const srv of sampleServices) {
    await upsertDoc("services", srv.id, srv);
  }
  console.log(`  ✓ Seeded ${sampleServices.length} initial service requests`);

  console.log("🎉 Firestore seeding complete!");
}

seedDatabase().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
