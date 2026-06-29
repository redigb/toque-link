"use server";

import { z } from "zod";
import { getStore, createStore } from "../repos/stores";
import { getUserByEmail, createUser, hashPassword } from "../repos/users";
import { createSession, deleteSession } from "../session";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth-options";

// Esquemas de validación con Zod
const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  storeName: z.string().min(3, "El nombre de la tienda debe tener al menos 3 caracteres"),
  slug: z
    .string()
    .min(3, "El enlace debe tener al menos 3 caracteres")
    .regex(/^[a-z0-9-]+$/, "El enlace solo debe contener letras minúsculas, números y guiones"),
});

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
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
    // 1. Validar disponibilidad del slug
    const existingStore = await getStore(sanitizedSlug);
    if (existingStore) {
      return {
        success: false,
        errors: { slug: "Este enlace de tienda ya está en uso. Elige otro." },
      };
    }

    // 2. Validar disponibilidad del email
    const existingUser = await getUserByEmail(sanitizedEmail);
    if (existingUser) {
      return {
        success: false,
        errors: { email: "Este correo ya está registrado en ToqueLink." },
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
    console.error("Error al registrar comerciante:", error);
    return {
      success: false,
      message: "Ocurrió un error inesperado durante el registro. Inténtalo de nuevo.",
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
      message: "No pudimos validar tu cuenta de Google. Intenta iniciar sesión nuevamente.",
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
        errors: { slug: "Este enlace de tienda ya está en uso. Elige otro." },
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
    console.error("Error al completar registro con Google:", error);
    return {
      success: false,
      message: "Ocurrió un error inesperado al crear tu tienda.",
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
        message: "El correo electrónico o la contraseña son incorrectos.",
      };
    }

    // 2. Validar la contraseña
    const incomingHash = await hashPassword(password);
    if (user.passwordHash !== incomingHash) {
      return {
        success: false,
        message: "El correo electrónico o la contraseña son incorrectos.",
      };
    }

    // 3. Crear sesión
    await createSession({
      email: user.email,
      storeSlug: user.storeSlug,
    });
  } catch (error: any) {
    console.error("Error en el login:", error);
    return {
      success: false,
      message: "Ocurrió un error inesperado al iniciar sesión.",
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
