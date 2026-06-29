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
  title: z.string().min(3, "Name must be at least 3 characters"),
  price: z.number().min(0.01, "Price must be greater than 0"),
  currency: z.string().default("PEN"),
  imageUrl: z.string().optional(),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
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
    return { success: false, message: "Unauthorized." };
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
    console.error("Error generating presigned URL:", error);
    return { success: false, message: "Error preparing image upload." };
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
    return { success: false, message: "Unauthorized." };
  }

  // Validaciones Zod
  const result = productSchema.safeParse(data);
  if (!result.success) {
    return { success: false, message: "Invalid product data." };
  }

  try {
    const store = await getStore(session.storeSlug);
    if (!store) {
      return { success: false, message: "Store not found." };
    }

    // FREE plan limit gating
    if (store.plan === "FREE") {
      const currentCount = await countProducts(session.storeSlug);
      if (currentCount >= 15) {
        return {
          success: false,
          message:
            "You have reached the 15-product limit for the Free Plan. Upgrade to the Pro Plan to add unlimited products.",
        };
      }
    }

    const newProd = await createProduct(session.storeSlug, result.data);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true, productId: newProd.id };
  } catch (error) {
    console.error("Error creating product:", error);
    return { success: false, message: "Error saving product." };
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
    return { success: false, message: "Unauthorized." };
  }

  try {
    await updateProduct(session.storeSlug, productId, data);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating product:", error);
    return { success: false, message: "Error saving changes." };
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
    return { success: false, message: "Unauthorized." };
  }

  try {
    await deleteProduct(session.storeSlug, productId);
    revalidatePath("/dashboard/products");
    revalidatePath(`/${session.storeSlug}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { success: false, message: "Error deleting the product." };
  }
}
