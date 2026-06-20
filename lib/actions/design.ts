"use server";

import { getSession } from "../session";
import { updateStoreTheme, StoreTheme } from "../repos/stores";
import { revalidatePath } from "next/cache";

/**
 * Actualiza el diseño visual (tema) de la tienda y revalida las páginas afectadas.
 */
export async function updateThemeAction(
  theme: Partial<StoreTheme>
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "No autorizado." };
  }

  try {
    await updateStoreTheme(session.storeSlug, theme);
    // Revalidamos el catálogo público y el dashboard
    revalidatePath(`/${session.storeSlug}`);
    revalidatePath("/dashboard/design");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar tema de la tienda:", error);
    return { success: false, message: "Error al guardar la configuración de diseño." };
  }
}
