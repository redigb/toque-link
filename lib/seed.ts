import { createStore } from "./repos/stores";
import { createUser, hashPassword } from "./repos/users";
import { createProduct } from "./repos/products";

async function main() {
  console.log("🚀 Iniciando seed de datos para ToqueLink...");
  const slug = "demo";
  const email = "judge@taplink.app";
  const password = "password123";

  try {
    // 1. Crear usuario
    const hash = await hashPassword(password);
    await createUser(email, slug, hash);
    console.log(`✅ Usuario creado: ${email} (Password: ${password})`);

    // 2. Crear tienda
    await createStore(slug, email, "La Bodeguita de Juan");
    console.log(`✅ Tienda '${slug}' creada exitosamente.`);

    // 3. Crear productos de ejemplo
    const productos = [
      {
        title: "Café Orgánico de Chanchamayo (250g)",
        price: 28.5,
        currency: "PEN",
        category: "Café",
        description:
          "Café arábica premium cultivado bajo sombra en la selva central de Perú. Notas de chocolate y avellanas.",
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&auto=format&fit=crop&q=60",
      },
      {
        title: "Chocolate Bitter Cacao 70%",
        price: 12.0,
        currency: "PEN",
        category: "Dulces",
        description:
          "Barra de chocolate artesanal con cacao chuncho fino de aroma de Cusco.",
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1548907040-4d42b52125e0?w=500&auto=format&fit=crop&q=60",
      },
      {
        title: "Miel de Abeja Silvestre (500g)",
        price: 22.0,
        currency: "PEN",
        category: "Despensa",
        description:
          "Miel de abeja 100% natural, recolectada de bosques secos de Piura.",
        inStock: true,
        imageUrl:
          "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=60",
      },
    ];

    for (const prod of productos) {
      await createProduct(slug, prod);
      console.log(`📦 Producto '${prod.title}' agregado.`);
    }

    console.log("🎉 Seed finalizado exitosamente.");
  } catch (error: any) {
    if (error.name === "ConditionalCheckFailedException") {
      console.log(
        "⚠️ Los datos de semilla ya existen en la base de datos (tienda o usuario ya registrados)."
      );
    } else {
      console.error("❌ Error al sembrar los datos:", error.message || error);
    }
  }
}

main();
