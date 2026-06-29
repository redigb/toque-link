import fs from "fs";
import path from "path";

try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const index = trimmed.indexOf("=");
        if (index > 0) {
          const key = trimmed.substring(0, index).trim();
          let val = trimmed.substring(index + 1).trim();
          if (val.startsWith('"') && val.endsWith('"')) {
            val = val.substring(1, val.length - 1);
          } else if (val.startsWith("'") && val.endsWith("'")) {
            val = val.substring(1, val.length - 1);
          }
          process.env[key] = val;
        }
      }
    });
    console.log("ℹ️ .env.local file loaded natively successfully.");
  }
} catch (e) {
  console.error("⚠️ Could not load .env.local natively:", e);
}

import { createStore, updateStoreSubscription } from "./repos/stores";
import { createUser, hashPassword } from "./repos/users";
import { createProduct } from "./repos/products";

async function main() {
  console.log("🚀 Starting data seed for ToqueLink...");
  
  // 1. Seed FREE (Normal) Account
  const freeSlug = "demo";
  const freeEmail = "judge@taplink.app";
  const freePassword = "password123";

  // 2. Seed PRO (Advanced) Account
  const proSlug = "muebles-sarcos";
  const proEmail = "pro@toquelink.app";
  const proPassword = "password123";

  try {
    const passwordHash = await hashPassword(freePassword);
    
    // ================= SEED FREE ACCOUNT =================
    try {
      await createUser(freeEmail, freeSlug, passwordHash);
      console.log(`✅ FREE user created: ${freeEmail} (Password: ${freePassword})`);
      await createStore(freeSlug, freeEmail, "Juan's Little Store");
      console.log(`✅ FREE store '${freeSlug}' created.`);

      // FREE catalog products (Coffee, chocolate, honey)
      const freeProducts = [
        {
          title: "Chanchamayo Organic Coffee (250g)",
          price: 28.5,
          currency: "PEN",
          category: "Coffee",
          description: "Premium arabica coffee grown in the shade of Peru's central jungle. Notes of chocolate and hazelnut.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&auto=format&fit=crop&q=60",
        },
        {
          title: "70% Cacao Bitter Chocolate",
          price: 12.0,
          currency: "PEN",
          category: "Sweets",
          description: "Artisanal chocolate bar made with fine aromatic chuncho cacao from Cusco.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1548907040-4d42b52125e0?w=500&auto=format&fit=crop&q=60",
        },
        {
          title: "Wild Honey (500g)",
          price: 22.0,
          currency: "PEN",
          category: "Pantry",
          description: "100% natural wild honey, harvested from the dry forests of Piura.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=60",
        }
      ];

      for (const prod of freeProducts) {
        await createProduct(freeSlug, prod);
      }
      console.log("📦 FREE products seeded.");
    } catch (e: any) {
      if (e.name === "ConditionalCheckFailedException") {
        console.log("⚠️ FREE user or store already exists in the database.");
      } else {
        throw e;
      }
    }

    // ================= SEED PRO ACCOUNT =================
    try {
      await createUser(proEmail, proSlug, passwordHash);
      console.log(`✅ PRO user created: ${proEmail} (Password: ${proPassword})`);
      await createStore(proSlug, proEmail, "Sarcos Furniture");
      
      // Activate PRO plan immediately for the seed PRO account
      await updateStoreSubscription(proSlug, "active", "PRO", "sub_demo_seed_pro_123");
      console.log(`✅ PRO store '${proSlug}' created and PRO subscription activated.`);

      // PRO catalog products (Premium Furniture)
      const proProducts = [
        {
          title: "Furnix Cubic Modular Sofa",
          price: 2450.0,
          currency: "PEN",
          category: "Living Room",
          description: "Modular sofa upholstered in liquid-repellent textured linen. Internal solid pine wood structure. High-density foam for maximum comfort and geometric elegance.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Nogal Oval Dining Table",
          price: 1890.0,
          currency: "PEN",
          category: "Dining Room",
          description: "Dining table carved in American walnut with exposed grains and premium matte sealer. Architectural conical base. Fits 6 to 8 diners.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Emerald Velvet Accent Chair",
          price: 420.0,
          currency: "PEN",
          category: "Bedroom",
          description: "Accent chair upholstered in emerald green Italian velvet with powder-coated matte black steel legs and gold tips.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Minimalist Copper Floor Lamp",
          price: 310.0,
          currency: "PEN",
          category: "Lighting",
          description: "Arc floor lamp with adjustable shade in polished copper and heavy black marble base. Perfect for reading or warm living room lighting.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=60",
        }
      ];

      for (const prod of proProducts) {
        await createProduct(proSlug, prod);
      }
      console.log("📦 PRO products seeded.");
    } catch (e: any) {
      if (e.name === "ConditionalCheckFailedException") {
        console.log("⚠️ PRO user or store already exists in the database.");
      } else {
        throw e;
      }
    }

    console.log("🎉 Seed completed successfully.");
  } catch (error) {
    console.error("❌ General error during seed:", error);
  }
}

main();
