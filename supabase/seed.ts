/**
 * Development Seed Script for CampusSwap
 * Populates realistic student sample listings (marked is_sample = true).
 *
 * Usage:
 *   Ensure .env.local has NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *   Run: npm run seed
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "node:fs";
import * as path from "node:path";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_USERS = [
  {
    email: "aarav.demo@campusswap.edu",
    password: "DemoUser@2026!",
    full_name: "Aarav Sharma (Sample Seller)",
    college_name: "IIT Delhi",
    campus: "Nilgiri Hostel, North Campus",
    contact_preference: "in_app",
  },
  {
    email: "priya.demo@campusswap.edu",
    password: "DemoUser@2026!",
    full_name: "Priya Nair (Sample Seller)",
    college_name: "NIT Surathkal",
    campus: "Ganga Block, Girls Hostel",
    contact_preference: "in_app",
  },
  {
    email: "rohan.demo@campusswap.edu",
    password: "DemoUser@2026!",
    full_name: "Rohan Verma (Sample Seller)",
    college_name: "BITS Pilani",
    campus: "Ram Bhawan",
    contact_preference: "email",
  },
];

const SAMPLE_LISTINGS = [
  {
    sellerIndex: 0,
    title: "Introduction to Algorithms (CLRS 4th Edition)",
    description:
      "Hardcover edition used for 3rd semester DSA course. Clean pages with zero pen markings, only light corner wear on the cover. Great for placements and competitive programming prep.",
    price: 650,
    category: "Books",
    condition: "Like New",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Central Library Steps",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 1,
    title: "Dell Inspiron 14 Laptop (i5 11th Gen, 16GB RAM, 512GB SSD)",
    description:
      "Used for two semesters of CS coursework and coding projects. Includes original 65W charger and a padded sleeve. Battery lasts around 5 hours on moderate use.",
    price: 28500,
    category: "Electronics",
    condition: "Good",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Lecture Hall Complex",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 2,
    title: "Casio fx-991EX Classwiz Scientific Calculator",
    description:
      "Exam-approved non-programmable scientific calculator. Display and solar panel work flawlessly. Comes with the slide-on protective hard case.",
    price: 850,
    category: "Electronics",
    condition: "Like New",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Engineering Workshop Gate",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 0,
    title: "Foldable Engineered Wood Study Table",
    description:
      "Sturdy portable study table with metal legs and cup-holder slot. Ideal for hostel beds or compact rooms. Easy to fold and carry.",
    price: 1100,
    category: "Furniture",
    condition: "Good",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Nilgiri Hostel Gate",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 1,
    title: "Ergonomic Mesh Study & Office Chair",
    description:
      "Comfortable mid-back mesh chair with adjustable height and lumbar support. Wheels roll smoothly. Selling because I am graduating next month.",
    price: 2900,
    category: "Furniture",
    condition: "Good",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Ganga Block Reception",
    status: "Reserved",
    images: [
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 2,
    title: "Sony WH-CH720N Wireless Noise Cancelling Headphones",
    description:
      "Lightweight over-ear ANC headphones, great for studying in noisy hostels or libraries. Includes USB-C charging cable and 3.5mm audio cable.",
    price: 4800,
    category: "Electronics",
    condition: "Like New",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Student Activity Center",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 0,
    title: "Wildcraft 32L Laptop Backpack (Navy)",
    description:
      "Water-resistant campus backpack with padded 15.6-inch laptop compartment and two side bottle pockets. All zippers work cleanly.",
    price: 0,
    category: "Accessories",
    condition: "Good",
    listing_type: "Exchange",
    exchange_description:
      "Looking to exchange for a 10,000mAh+ power bank or a good badminton racket.",
    location: "Main Canteen",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 1,
    title: "Hero Sprint Hybrid Campus Bicycle (26T)",
    description:
      "Single-speed campus commuter bicycle with front suspension, mudguards, bell, and combination chain lock included. Tires recently serviced.",
    price: 4200,
    category: "Sports",
    condition: "Good",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Cycle Stand B",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 2,
    title: "LED Touch Desk Lamp with USB Charging",
    description:
      "3 brightness modes, warm-to-cool light control, flexible gooseneck. Giving away free to a first-year student who needs one for late-night study!",
    price: 0,
    category: "Furniture",
    condition: "Like New",
    listing_type: "Free",
    exchange_description: null,
    location: "Ram Bhawan Common Room",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 0,
    title: "Keychron K2 Mechanical Keyboard (Brown Switches)",
    description:
      "Compact 75% wireless/wired mechanical keyboard with white backlight. Tactile brown switches that are quiet enough for shared dorm rooms.",
    price: 3900,
    category: "Electronics",
    condition: "Like New",
    listing_type: "For Sale",
    exchange_description: null,
    location: "Computer Science Dept",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 1,
    title: "Engineering Drawing Mini Drafter & Roller Scale Set",
    description:
      "Complete 1st-year engineering graphics kit with mini drafter, acrylic set squares, and carrying pouch. Free for incoming freshers!",
    price: 0,
    category: "Stationery",
    condition: "Good",
    listing_type: "Free",
    exchange_description: null,
    location: "Architecture Studio",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    sellerIndex: 2,
    title: "Campus Oversized Cotton Hoodie (Size L)",
    description:
      "Warm fleece-lined charcoal hoodie worn only twice. Clean and freshly washed. Open to exchanging for GATE/ECE reference books or selling.",
    price: 550,
    category: "Clothing",
    condition: "Brand New",
    listing_type: "Exchange",
    exchange_description:
      "Open to exchanging for Signals & Systems (Oppenheim) textbook or a desk organizer.",
    location: "Sports Complex",
    status: "Available",
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    ],
  },
];

async function getOrCreateDemoUsers() {
  const { data: existingList, error: listErr } =
    await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  const userIds: string[] = [];

  for (const demo of DEMO_USERS) {
    const found = existingList.users.find((u) => u.email === demo.email);
    let userId = found?.id;

    if (!userId) {
      const { data: created, error: createErr } =
        await supabase.auth.admin.createUser({
          email: demo.email,
          password: demo.password,
          email_confirm: true,
          user_metadata: {
            full_name: demo.full_name,
            college_name: demo.college_name,
            campus: demo.campus,
          },
        });
      if (createErr) throw createErr;
      userId = created.user.id;
    }

    await supabase.from("profiles").upsert({
      id: userId,
      full_name: demo.full_name,
      college_name: demo.college_name,
      campus: demo.campus,
      contact_preference: demo.contact_preference,
      is_demo: true,
    });

    userIds.push(userId);
  }

  return userIds;
}

async function seed() {
  console.log("Seeding CampusSwap sample data...");
  const sellerIds = await getOrCreateDemoUsers();

  // Remove prior sample listings so re-running seed is idempotent
  const { error: deleteErr } = await supabase
    .from("listings")
    .delete()
    .eq("is_sample", true);
  if (deleteErr) throw deleteErr;

  for (const item of SAMPLE_LISTINGS) {
    const sellerId = sellerIds[item.sellerIndex];
    const { data: listing, error: insertErr } = await supabase
      .from("listings")
      .insert({
        user_id: sellerId,
        title: item.title,
        description: item.description,
        price: item.price,
        category: item.category,
        condition: item.condition,
        listing_type: item.listing_type,
        exchange_description: item.exchange_description,
        location: item.location,
        contact_preference: "in_app",
        status: item.status,
        is_sample: true,
      })
      .select("id")
      .single();

    if (insertErr) throw insertErr;

    const imageRows = item.images.map((url, idx) => ({
      listing_id: listing.id,
      image_url: url,
      sort_order: idx,
    }));

    const { error: imgErr } = await supabase
      .from("listing_images")
      .insert(imageRows);
    if (imgErr) throw imgErr;
  }

  console.log(`Seeded ${SAMPLE_LISTINGS.length} sample listings successfully.`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
