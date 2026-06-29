"use server";

import { z } from "zod";
import { getStore, createStore } from "../repos/stores";
import { getUserByEmail, createUser, hashPassword } from "../repos/users";
import { createSession, deleteSession } from "../session";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth-options";

// Validation schemas with Zod
const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  storeName: z.string().min(3, "Store name must be at least 3 characters"),
  slug: z
    .string()
    .min(3, "Link must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "The link must only contain lowercase letters, numbers, and hyphens"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

const googleRegisterSchema = registerSchema.omit({
  email: true,
  password: true,
});

export type ActionState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/**
 * Registra a un nuevo comerciante, crea su tienda y establece la sesión.
 */
export async function registerMerchant(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const storeName = formData.get("storeName") as string;
  const slug = formData.get("slug") as string;

  const result = registerSchema.safeParse({ email, password, storeName, slug });

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      if (issue.path[0]) errors[issue.path[0] as string] = issue.message;
    });
    return { success: false, errors };
  }

  const sanitizedSlug = slug.toLowerCase().trim();
  const sanitizedEmail = email.toLowerCase().trim();

  try {
    // 1. Validate slug availability
    const existingStore = await getStore(sanitizedSlug);
    if (existingStore) {
      return {
        success: false,
        errors: { slug: "This store link is already in use. Please choose another." },
      };
    }

    // 2. Validate email availability
    const existingUser = await getUserByEmail(sanitizedEmail);
    if (existingUser) {
      return {
        success: false,
        errors: { email: "This email is already registered with ToqueLink." },
      };
    }

    // 3. Crear el hash de la contraseña
    const passwordHash = await hashPassword(password);

    // 4. Crear el usuario
    await createUser(sanitizedEmail, sanitizedSlug, passwordHash);

    // 5. Crear la tienda (store config)
    await createStore(sanitizedSlug, sanitizedEmail, storeName);

    // 6. Establecer la sesión en cookies
    await createSession({
      email: sanitizedEmail,
      storeSlug: sanitizedSlug,
    });
  } catch (error: any) {
    console.error("Error registering merchant:", error);
    return {
      success: false,
      message: "An unexpected error occurred during registration. Please try again.",
    };
  }

  // Redireccionar al dashboard después del registro exitoso
  redirect("/dashboard");
}

/**
 * Completa el alta de tienda para un usuario autenticado con Google.
 */
export async function registerGoogleMerchant(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  const authSession = await getServerSession(authOptions);
  const email = authSession?.user?.email?.toLowerCase().trim();

  if (!email) {
    return {
      success: false,
      message: "We could not validate your Google account. Please try signing in again.",
    };
  }

  const storeName = formData.get("storeName") as string;
  const slug = formData.get("slug") as string;
  const result = googleRegisterSchema.safeParse({ storeName, slug });

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      if (issue.path[0]) errors[issue.path[0] as string] = issue.message;
    });
    return { success: false, errors };
  }

  const sanitizedSlug = slug.toLowerCase().trim();

  try {
    const existingStore = await getStore(sanitizedSlug);
    if (existingStore) {
      return {
        success: false,
        errors: { slug: "This store link is already in use. Please choose another." },
      };
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      await createSession({ email: existingUser.email, storeSlug: existingUser.storeSlug });
    } else {
      await createUser(email, sanitizedSlug, "oauth:google");
      await createStore(sanitizedSlug, email, storeName);
      await createSession({ email, storeSlug: sanitizedSlug });
    }
  } catch (error: any) {
    console.error("Error completing Google registration:", error);
    return {
      success: false,
      message: "An unexpected error occurred while creating your store.",
    };
  }

  redirect("/dashboard");
}

/**
 * Autentica a un comerciante y establece su sesión.
 */
export async function loginMerchant(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const result = loginSchema.safeParse({ email, password });

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      if (issue.path[0]) errors[issue.path[0] as string] = issue.message;
    });
    return { success: false, errors };
  }

  const sanitizedEmail = email.toLowerCase().trim();

  try {
    // 1. Buscar el usuario
    const user = await getUserByEmail(sanitizedEmail);
    if (!user) {
      return {
        success: false,
        message: "Incorrect email or password.",
      };
    }

    // 2. Validar la contraseña
    const incomingHash = await hashPassword(password);
    if (user.passwordHash !== incomingHash) {
      return {
        success: false,
        message: "Incorrect email or password.",
      };
    }

    // 3. Crear sesión
    await createSession({
      email: user.email,
      storeSlug: user.storeSlug,
    });
  } catch (error: any) {
    console.error("Error during login:", error);
    return {
      success: false,
      message: "An unexpected error occurred while signing in.",
    };
  }

  // Redireccionar al dashboard
  redirect("/dashboard");
}

/**
 * Cierra la sesión activa y redirige al login.
 */
export async function logoutMerchant(): Promise<void> {
  await deleteSession();
  redirect("/login");
}

/**
 * Verifica si un slug de tienda está disponible.
 */
export async function checkSlugAvailability(slug: string): Promise<boolean> {
  const sanitized = slug.toLowerCase().trim();
  if (sanitized.length < 3 || !/^[a-z0-9-]+$/.test(sanitized)) {
    return false;
  }
  const store = await getStore(sanitized);
  return store === null;
}
