"use server";

import { z } from "zod";
import { getSession } from "../session";
import { getStore } from "../repos/stores";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  countProducts,
} from "../repos/products";
import { getPresignedUploadUrl, getPublicUrl } from "../s3";
import { revalidatePath } from "next/cache";

const productSchema = z.object({
  title: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  price: z.number().min(0.01, "El precio debe ser mayor a 0"),
  currency: z.string().default("PEN"),
  imageUrl: z.string().optional(),
  description: z.string().optional(),
  category: z.string().min(1, "La categoría es requerida"),
  inStock: z.boolean().default(true),
  ctaText: z.string().optional(),
});

/**
 * Crea una URL firmada (Presigned URL) para que el navegador
 * suba la imagen del producto directamente a S3 de forma segura.
 */
export async function getUploadUrlAction(
  fileName: string,
  fileType: string
): Promise<{ success: boolean; uploadUrl?: string; publicUrl?: string; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  try {
    const fileExtension = fileName.split(".").pop();
    // Generar un nombre único para evitar colisiones en S3
    const key = `stores/${session.storeSlug}/products/${Date.now()}.${fileExtension}`;

    const uploadUrl = await getPresignedUploadUrl(key, fileType);
    const publicUrl = getPublicUrl(key);

    return {
      success: true,
      uploadUrl,
      publicUrl,
    };
  } catch (error) {
    console.error("Error al generar presigned URL:", error);
    return { success: false, message: "Error al preparar la subida de imagen." };
  }
}

/**
 * Agrega un nuevo producto a la tienda del comerciante actual.
 * Valida límites del plan (máximo 15 productos en plan FREE).
 */
export async function createProductAction(
  data: z.infer<typeof productSchema>
): Promise<{ success: boolean; message?: string; productId?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  // Validaciones Zod
  const result = productSchema.safeParse(data);
  if (!result.success) {
    return { success: false, message: "Datos de producto no válidos." };
  }

  try {
    const store = await getStore(session.storeSlug);
    if (!store) {
      return { success: false, message: "Tienda no encontrada." };
    }

    // Gating del plan FREE
    if (store.plan === "FREE") {
      const currentCount = await countProducts(session.storeSlug);
      if (currentCount >= 15) {
        return {
          success: false,
          message:
            "Has alcanzado el límite de 15 productos del Plan Gratuito. Sube al Plan Pro para agregar productos ilimitados.",
        };
      }
    }

    const newProd = await createProduct(session.storeSlug, result.data);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true, productId: newProd.id };
  } catch (error) {
    console.error("Error al crear producto:", error);
    return { success: false, message: "Error al guardar el producto." };
  }
}

/**
 * Modifica los atributos de un producto existente.
 */
export async function updateProductAction(
  productId: string,
  data: Partial<z.infer<typeof productSchema>>
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  try {
    await updateProduct(session.storeSlug, productId, data);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return { success: false, message: "Error al guardar los cambios." };
  }
}

/**
 * Elimina un producto.
 */
export async function deleteProductAction(
  productId: string
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  try {
    await deleteProduct(session.storeSlug, productId);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true };
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return { success: false, message: "Error al eliminar el producto." };
  }
}
