import { db } from "../db";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { env } from "../env";

const TABLE_NAME = env.dynamoTableName;

export interface UserProfile {
  email: string;
  storeSlug: string;
  passwordHash: string;
  createdAt: string;
}

/**
 * Hashea una contraseña usando SHA-256 a través de la Web Crypto API.
 * Altamente compatible con Serverless y entornos Edge de Vercel.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  // Agregamos un salt estático para fortalecer el hash en este MVP
  const salt = encoder.encode("taplink-salt-2026");
  
  const combined = new Uint8Array(data.length + salt.length);
  combined.set(data);
  combined.set(salt, data.length);

  const hashBuffer = await crypto.subtle.digest("SHA-256", combined);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Obtiene el perfil de un usuario por su email.
 */
export async function getUserByEmail(
  email: string
): Promise<UserProfile | null> {
  try {
    const result = await db.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `USER#${email.toLowerCase().trim()}`,
          SK: "PROFILE",
        },
      })
    );
    return (result.Item as UserProfile) || null;
  } catch (error) {
    console.error("Error al obtener el usuario:", error);
    return null;
  }
}

/**
 * Registra un nuevo comerciante en el sistema, vinculándolo con su tienda.
 */
export async function createUser(
  email: string,
  storeSlug: string,
  passwordHash: string
): Promise<UserProfile> {
  const newUser: UserProfile = {
    email: email.toLowerCase().trim(),
    storeSlug: storeSlug.toLowerCase().trim(),
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `USER#${newUser.email}`,
        SK: "PROFILE",
        ...newUser,
      },
      ConditionExpression: "attribute_not_exists(PK)", // Evita que se duplique el mismo email
    })
  );

  return newUser;
}
