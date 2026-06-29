"use server";

import { getSession } from "../session";
import { updateStoreTheme, StoreTheme, updateStoreSubscription } from "../repos/stores";
import { revalidatePath } from "next/cache";

/**
 * Updates the visual design (theme) of the store and revalidates affected pages.
 */
export async function updateThemeAction(
  theme: Partial<StoreTheme>
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Unauthorized." };
  }

  try {
    await updateStoreTheme(session.storeSlug, theme);
    // Revalidate the public catalog and dashboard
    revalidatePath(`/${session.storeSlug}`);
    revalidatePath("/dashboard/design");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error updating store theme:", error);
    return { success: false, message: "Failed to save the design configuration." };
  }
}

/**
 * Instantly activates the PRO plan for testing and demos in local/sandbox environments.
 */
export async function upgradeToProDemoAction(): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Unauthorized." };
  }

  try {
    await updateStoreSubscription(session.storeSlug, "active", "PRO", "sub_demo_bypass_123");
    // Revalidate views
    revalidatePath(`/${session.storeSlug}`);
    revalidatePath("/dashboard/design");
    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error activating PRO demo bypass:", error);
    return { success: false, message: "Failed to activate the demo plan." };
  }
}
