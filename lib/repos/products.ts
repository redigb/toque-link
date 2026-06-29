import { db } from "../db";
import {
  QueryCommand,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import { ulid } from "ulid";
import { env } from "../env";

const TABLE_NAME = env.dynamoTableName;

export interface Product {
  id: string;
  title: string;
  price: number;
  currency: string;
  imageUrl?: string;
  description?: string;
  category: string;
  inStock: boolean;
  ctaText?: string;
  createdAt: string;
}

/**
 * Obtiene todos los productos de una tienda.
 * Ordenados cronológicamente por defecto por el orden lexicográfico del ULID en el SK.
 */
export async function listProducts(slug: string): Promise<Product[]> {
  try {
    const result = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `STORE#${slug.toLowerCase()}`,
          ":skPrefix": "PRODUCT#",
        },
      })
    );

    return (
      (result.Items as any[])?.map((item) => ({
        id: item.SK.replace("PRODUCT#", ""),
        title: item.title,
        price: item.price,
        currency: item.currency,
        imageUrl: item.imageUrl,
        description: item.description,
        category: item.category,
        inStock: item.inStock,
        ctaText: item.ctaText,
        createdAt: item.createdAt,
      })) || []
    );
  } catch (error) {
    console.error("Error al listar productos:", error);
    return [];
  }
}

/**
 * Obtiene un producto por su id y el slug de la tienda.
 */
export async function getProduct(
  slug: string,
  productId: string
): Promise<Product | null> {
  try {
    const result = await db.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `STORE#${slug.toLowerCase()}`,
          SK: `PRODUCT#${productId}`,
        },
      })
    );

    if (!result.Item) return null;

    return {
      id: productId,
      title: result.Item.title,
      price: result.Item.price,
      currency: result.Item.currency,
      imageUrl: result.Item.imageUrl,
      description: result.Item.description,
      category: result.Item.category,
      inStock: result.Item.inStock,
      ctaText: result.Item.ctaText,
      createdAt: result.Item.createdAt,
    };
  } catch (error) {
    console.error("Error al obtener el producto:", error);
    return null;
  }
}

/**
 * Crea un producto asociado a una tienda.
 */
export async function createProduct(
  slug: string,
  data: Omit<Product, "id" | "createdAt">
): Promise<Product> {
  const id = ulid();
  const createdAt = new Date().toISOString();

  const newProduct: Product = {
    id,
    createdAt,
    ...data,
  };

  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: `PRODUCT#${id}`,
        title: newProduct.title,
        price: newProduct.price,
        currency: newProduct.currency,
        imageUrl: newProduct.imageUrl || null,
        description: newProduct.description || null,
        category: newProduct.category,
        inStock: newProduct.inStock,
        ctaText: newProduct.ctaText || null,
        createdAt: newProduct.createdAt,
      },
    })
  );

  return newProduct;
}

/**
 * Actualiza los atributos de un producto existente.
 */
export async function updateProduct(
  slug: string,
  productId: string,
  data: Partial<Omit<Product, "id" | "createdAt">>
): Promise<void> {
  const updateExpression: string[] = [];
  const expressionAttributeValues: Record<string, any> = {};
  const expressionAttributeNames: Record<string, string> = {};

  for (const [key, value] of Object.entries(data)) {
    // Si el valor es indefinido, no lo procesamos
    if (value === undefined) continue;
    
    updateExpression.push(`#${key} = :${key}`);
    expressionAttributeValues[`:${key}`] = value;
    expressionAttributeNames[`#${key}`] = key;
  }

  if (updateExpression.length === 0) return;

  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: `PRODUCT#${productId}`,
      },
      UpdateExpression: `SET ${updateExpression.join(", ")}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
    })
  );
}

/**
 * Elimina un producto.
 */
export async function deleteProduct(
  slug: string,
  productId: string
): Promise<void> {
  await db.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: `PRODUCT#${productId}`,
      },
    })
  );
}

/**
 * Cuenta la cantidad de productos actuales de una tienda.
 * Útil para aplicar el límite de 15 productos en el plan FREE.
 */
export async function countProducts(slug: string): Promise<number> {
  try {
    const result = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `STORE#${slug.toLowerCase()}`,
          ":skPrefix": "PRODUCT#",
        },
        Select: "COUNT",
      })
    );
    return result.Count || 0;
  } catch (error) {
    console.error("Error al contar productos:", error);
    return 0;
  }
}
