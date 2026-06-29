import { getStore } from "@/lib/repos/stores";
import { getProduct, listProducts } from "@/lib/repos/products";
import { notFound } from "next/navigation";
import ProductDetailView from "@/components/ProductDetailView";

interface ProductPageProps {
  params: Promise<{
    tienda: string;
    productoId: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { tienda, productoId } = await params;

  // 1. Obtener tienda, producto y todos los productos para recomendaciones
  const [store, product, allProducts] = await Promise.all([
    getStore(tienda),
    getProduct(tienda, productoId),
    listProducts(tienda),
  ]);

  if (!store || !product) {
    notFound();
  }

  // Generar set de imágenes para el carrusel (soporta hasta 7)
  const getProductImages = (mainUrl?: string) => {
    if (!mainUrl) return [];
    
    // Si la URL contiene comas, significa que el comerciante ha guardado múltiples imágenes
    if (mainUrl.includes(",")) {
      return mainUrl.split(",").map((url) => url.trim()).slice(0, 7);
    }
    
    // De lo contrario, usamos la imagen principal y completamos el carrusel de demostración con imágenes de soporte estético editorial
    return [
      mainUrl,
      "https://images.unsplash.com/photo-1581428982868-e410dd047a90?q=80&w=600&auto=format&fit=crop", // Detalle de textura de tela fina
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600&auto=format&fit=crop", // Detalle de ensamble de madera fina
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=600&auto=format&fit=crop"  // Ambiente de decoración de alta gama
    ];
  };

  const carouselImages = getProductImages(product.imageUrl);

  // Filtrar productos similares para recomendar abajo (excluyendo el producto actual y priorizando misma categoría)
  const similarProducts = allProducts
    .filter((p) => p.id !== product.id && p.inStock)
    .sort((a, b) => {
      if (a.category === product.category && b.category !== product.category) return -1;
      if (a.category !== product.category && b.category === product.category) return 1;
      return 0;
    })
    .slice(0, 4); // Mostrar máximo 4

  // Crear enlace rápido de WhatsApp para comprar solo este producto
  const merchantPhone = store.whatsappPhone || "51999999999";
  const messageText = `*CONSULTA DE PRODUCTO - ${store.name}*\n--------------------------------\nHola, estoy interesado en este producto:\n- *${product.title}* (S/ ${product.price.toFixed(2)})\n\n¿Tienen disponibilidad?\nVerificado en ToqueLink.`;
  const whatsappUrl = `https://wa.me/${merchantPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(messageText)}`;
  const ctaText = product.ctaText || "Pedir por WhatsApp";

  return (
    <ProductDetailView
      store={store}
      product={product}
      similarProducts={similarProducts}
      carouselImages={carouselImages}
      whatsappUrl={whatsappUrl}
      ctaText={ctaText}
    />
  );
}
