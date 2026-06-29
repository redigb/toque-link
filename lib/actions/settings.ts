"use server";

import { getSession, createSession } from "../session";
import { getStore, createStore, updateStoreConfig, updateStoreSubscription } from "../repos/stores";
import { revalidatePath } from "next/cache";

/**
 * Updates the visible name of the active store.
 */
export async function updateStoreNameAction(
  name: string
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Unauthorized." };
  }

  const cleanName = name.trim();
  if (!cleanName) {
    return { success: false, message: "Name cannot be empty." };
  }

  try {
    await updateStoreConfig(session.storeSlug, { name: cleanName });
    revalidatePath(`/dashboard/settings`);
    revalidatePath(`/dashboard/design`);
    revalidatePath(`/dashboard`);
    revalidatePath(`/${session.storeSlug}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating store name:", error);
    return { success: false, message: "Failed to save the new name." };
  }
}

/**
 * Switches the active store the merchant is managing.
 */
export async function switchActiveStoreAction(
  slug: string
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Unauthorized." };
  }

  try {
    // Validate the store exists
    const targetStore = await getStore(slug);
    if (!targetStore) {
      return { success: false, message: "The selected store does not exist." };
    }

    // Validate the merchant is the owner
    if (targetStore.ownerEmail.toLowerCase() !== session.email.toLowerCase()) {
      return { success: false, message: "You are not the owner of this store." };
    }

    // Update the session cookie with the new active store slug
    await createSession({
      email: session.email,
      storeSlug: slug.toLowerCase(),
    });

    // Revalidate the entire control panel
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/design");
    revalidatePath("/dashboard/products");

    return { success: true };
  } catch (error) {
    console.error("Error switching active store:", error);
    return { success: false, message: "Failed to switch the active store." };
  }
}

/**
 * Creates an additional store under the same owner (PRO exclusive).
 */
export async function createAdditionalStoreAction(
  name: string,
  slug: string
): Promise<{ success: boolean; message?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Unauthorized." };
  }

  const cleanName = name.trim();
  const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");

  if (!cleanName || !cleanSlug) {
    return { success: false, message: "Name and URL slug cannot be empty." };
  }

  try {
    // 1. Get the owner's base store to validate plan
    const ownerStore = await getStore(session.storeSlug);
    if (!ownerStore) {
      return { success: false, message: "Base store not found." };
    }

    // 2. Validate the PRO plan
    if (ownerStore.plan !== "PRO") {
      return {
        success: false,
        message: "🔒 PRO Feature: The Pro Plan is required to create and manage multiple stores in ToqueLink.",
      };
    }

    // 3. Validate the slug is not already taken
    const existing = await getStore(cleanSlug);
    if (existing) {
      return { success: false, message: "This catalog URL (slug) is already in use. Please try another." };
    }

    // 4. Create the store
    await createStore(cleanSlug, session.email, cleanName);

    // 5. Since the user is PRO, activate the PRO plan on the new store immediately
    await updateStoreSubscription(cleanSlug, "active", "PRO", `sub_demo_multi_${Date.now()}`);

    // Revalidate
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    console.error("Error creating additional store:", error);
    return { success: false, message: "Failed to process the creation of the additional catalog." };
  }
}
