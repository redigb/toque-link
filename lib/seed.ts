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
    console.log("ℹ️ Archivo .env.local cargado nativamente con éxito.");
  }
} catch (e) {
  console.error("⚠️ No se pudo cargar .env.local de forma nativa:", e);
}

import { createStore, updateStoreSubscription } from "./repos/stores";
import { createUser, hashPassword } from "./repos/users";
import { createProduct } from "./repos/products";

async function main() {
  console.log("🚀 Iniciando seed de datos para ToqueLink...");
  
  // 1. Sembrar Cuenta FREE (Normal)
  const freeSlug = "demo";
  const freeEmail = "judge@taplink.app";
  const freePassword = "password123";

  // 2. Sembrar Cuenta PRO (Avanzada)
  const proSlug = "muebles-sarcos";
  const proEmail = "pro@toquelink.app";
  const proPassword = "password123";

  try {
    const passwordHash = await hashPassword(freePassword);
    
    // ================= SEED CUENTA FREE =================
    try {
      await createUser(freeEmail, freeSlug, passwordHash);
      console.log(`✅ Usuario FREE creado: ${freeEmail} (Password: ${freePassword})`);
      await createStore(freeSlug, freeEmail, "La Bodeguita de Juan");
      console.log(`✅ Tienda FREE '${freeSlug}' creada.`);

      // Productos del catálogo FREE (Café, chocolate, miel)
      const freeProducts = [
        {
          title: "Café Orgánico de Chanchamayo (250g)",
          price: 28.5,
          currency: "PEN",
          category: "Café",
          description: "Café arábica premium cultivado bajo sombra en la selva central de Perú. Notas de chocolate y avellanas.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&auto=format&fit=crop&q=60",
        },
        {
          title: "Chocolate Bitter Cacao 70%",
          price: 12.0,
          currency: "PEN",
          category: "Dulces",
          description: "Barra de chocolate artesanal con cacao chuncho fino de aroma de Cusco.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1548907040-4d42b52125e0?w=500&auto=format&fit=crop&q=60",
        },
        {
          title: "Miel de Abeja Silvestre (500g)",
          price: 22.0,
          currency: "PEN",
          category: "Despensa",
          description: "Miel de abeja 100% natural, recolectada de bosques secos de Piura.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=60",
        }
      ];

      for (const prod of freeProducts) {
        await createProduct(freeSlug, prod);
      }
      console.log("📦 Productos FREE sembrados.");
    } catch (e: any) {
      if (e.name === "ConditionalCheckFailedException") {
        console.log("⚠️ El usuario o tienda FREE ya existen en la base de datos.");
      } else {
        throw e;
      }
    }

    // ================= SEED CUENTA PRO =================
    try {
      await createUser(proEmail, proSlug, passwordHash);
      console.log(`✅ Usuario PRO creado: ${proEmail} (Password: ${proPassword})`);
      await createStore(proSlug, proEmail, "Muebles Sarcos");
      
      // Activar plan PRO de inmediato para la cuenta semilla PRO
      await updateStoreSubscription(proSlug, "active", "PRO", "sub_demo_seed_pro_123");
      console.log(`✅ Tienda PRO '${proSlug}' creada y suscripción PRO activada.`);

      // Productos del catálogo PRO (Muebles Premium)
      const proProducts = [
        {
          title: "Sofá Modular Cúbico Furnix",
          price: 2450.0,
          currency: "PEN",
          category: "Salas",
          description: "Sofá modular tapizado en lino texturizado repelente a líquidos. Estructura interna de madera maciza de pino. Espuma de alta densidad de máximo confort y elegancia geométrica.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Mesa de Comedor Ovalada Nogal",
          price: 1890.0,
          currency: "PEN",
          category: "Comedor",
          description: "Mesa de comedor tallada en nogal americano con vetas expuestas y sellador mate premium. Base cónica arquitectónica. Apta para 6 a 8 comensales.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Silla Auxiliar Terciopelo Esmeralda",
          price: 420.0,
          currency: "PEN",
          category: "Dormitorio",
          description: "Silla de acento tapizada en terciopelo italiano color verde esmeralda con patas de acero electropintadas en negro mate y puntas doradas.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&auto=format&fit=crop&q=60",
        },
        {
          title: "Lámpara de Pie Minimalista Cobre",
          price: 310.0,
          currency: "PEN",
          category: "Iluminación",
          description: "Lámpara de pie de arco con pantalla orientable en cobre pulido y base pesada de mármol negro. Perfecta para lectura o iluminación cálida de salas.",
          inStock: true,
          imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=60",
        }
      ];

      for (const prod of proProducts) {
        await createProduct(proSlug, prod);
      }
      console.log("📦 Productos PRO sembrados.");
    } catch (e: any) {
      if (e.name === "ConditionalCheckFailedException") {
        console.log("⚠️ El usuario o tienda PRO ya existen en la base de datos.");
      } else {
        throw e;
      }
    }

    console.log("🎉 Seed finalizado exitosamente.");
  } catch (error) {
    console.error("❌ Error general durante el seed:", error);
  }
}

main();
