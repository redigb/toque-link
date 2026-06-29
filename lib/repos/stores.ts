import { db } from "../db";
import { GetCommand, PutCommand, UpdateCommand, QueryCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { env } from "../env";

const TABLE_NAME = env.dynamoTableName;

export interface StoreTheme {
  accentColor: string;
  cardStyle: "glass" | "flat" | "outline";
  colorMode?: "light" | "dark";
  logoUrl?: string;
  welcomeMsg?: string;
  bannerUrl?: string;
  template?: "minimal" | "furnix";
  // Redes Sociales
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  // Opciones de visibilidad de bloques
  showHeroBanner?: boolean;
  showTimeline?: boolean;
  showBentoBanners?: boolean;
  showHeaderSearch?: boolean;
  // Textos y otros
  footerText?: string;
  typography?: "sans" | "serif" | "mono";
  // Banners promocionales personalizados
  bannerPromo1Url?: string;
  bannerPromo2Url?: string;
}

export interface StoreConfig {
  slug: string;
  name: string;
  ownerEmail: string;
  plan: "FREE" | "PRO";
  theme: StoreTheme;
  visitCount: number;
  createdAt: string;
  whatsappPhone?: string;
  subscriptionId?: string;
  subscriptionStatus?: string;
}

/**
 * Obtiene la configuración de una tienda por su slug único.
 */
export async function getStore(slug: string): Promise<StoreConfig | null> {
  try {
    const result = await db.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `STORE#${slug.toLowerCase()}`,
          SK: "CONFIG",
        },
      })
    );
    return (result.Item as StoreConfig) || null;
  } catch (error) {
    console.error("Error al obtener la tienda:", error);
    return null;
  }
}

/**
 * Crea una nueva tienda con valores iniciales y plan gratuito.
 * Lanza un error si el slug ya existe.
 */
export async function createStore(
  slug: string,
  ownerEmail: string,
  name: string
): Promise<void> {
  const defaultStore: StoreConfig = {
    slug: slug.toLowerCase(),
    name,
    ownerEmail: ownerEmail.toLowerCase(),
    plan: "FREE",
    theme: {
      accentColor: "#14b8a6",
      cardStyle: "glass",
      colorMode: "light",
      welcomeMsg: "Productos claros, pedidos simples y una vitrina lista para compartir.",
    },
    visitCount: 0,
    createdAt: new Date().toISOString(),
    whatsappPhone: "",
  };

  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: "CONFIG",
        ...defaultStore,
      },
      ConditionExpression: "attribute_not_exists(PK)", // Evita colisiones de slugs
    })
  );
}

/**
 * Actualiza la configuración general de la tienda (incluyendo whatsappPhone, name, theme, etc.)
 */
export async function updateStoreConfig(
  slug: string,
  fields: Partial<Omit<StoreConfig, "slug" | "ownerEmail" | "visitCount" | "createdAt" | "subscriptionId" | "subscriptionStatus">>
): Promise<void> {
  const updateExpression: string[] = [];
  const expressionAttributeValues: Record<string, any> = {};
  const expressionAttributeNames: Record<string, string> = {};

  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    
    if (key === "theme") {
      updateExpression.push("#theme = :theme");
      expressionAttributeValues[":theme"] = value;
      expressionAttributeNames["#theme"] = "theme";
    } else {
      updateExpression.push(`#${key} = :${key}`);
      expressionAttributeValues[`:${key}`] = value;
      expressionAttributeNames[`#${key}`] = key;
    }
  }

  if (updateExpression.length === 0) return;

  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: "CONFIG",
      },
      UpdateExpression: `SET ${updateExpression.join(", ")}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
    })
  );
}

/**
 * Actualiza el tema visual y la identidad de la tienda.
 */
export async function updateStoreTheme(
  slug: string,
  theme: Partial<StoreTheme>
): Promise<void> {
  const updateExpression: string[] = [];
  const expressionAttributeValues: Record<string, any> = {};
  const expressionAttributeNames: Record<string, string> = {
    "#theme": "theme",
  };

  for (const [key, value] of Object.entries(theme)) {
    updateExpression.push(`#theme.#${key} = :${key}`);
    expressionAttributeValues[`:${key}`] = value;
    expressionAttributeNames[`#${key}`] = key;
  }

  if (updateExpression.length === 0) return;

  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: "CONFIG",
      },
      UpdateExpression: `SET ${updateExpression.join(", ")}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
    })
  );
}

/**
 * Actualiza el estado de la suscripción de la tienda.
 */
export async function updateStoreSubscription(
  slug: string,
  status: string,
  plan: "FREE" | "PRO",
  subscriptionId?: string
): Promise<void> {
  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: "CONFIG",
      },
      UpdateExpression:
        "SET #plan = :plan, #subStatus = :status, #subId = :subId",
      ExpressionAttributeNames: {
        "#plan": "plan",
        "#subStatus": "subscriptionStatus",
        "#subId": "subscriptionId",
      },
      ExpressionAttributeValues: {
        ":plan": plan,
        ":status": status,
        ":subId": subscriptionId || null,
      },
    })
  );
}

/**
 * Incrementa de forma atómica el número de visitas de la tienda.
 */
export async function incrementVisitCount(slug: string): Promise<void> {
  try {
    await db.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `STORE#${slug.toLowerCase()}`,
          SK: "CONFIG",
        },
        UpdateExpression: "ADD visitCount :one",
        ExpressionAttributeValues: {
          ":one": 1,
        },
      })
    );
  } catch (error) {
    console.error("Error al incrementar contador de visitas:", error);
  }
}

/**
 * CONSULTA ESTRELLA (Single-table Query):
 * Obtiene la configuración de la tienda y todos sus productos en una sola llamada de red a DynamoDB.
 */
export async function getStoreWithProducts(
  slug: string
): Promise<{ store: StoreConfig | null; products: any[] }> {
  try {
    const result = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk",
        ExpressionAttributeValues: {
          ":pk": `STORE#${slug.toLowerCase()}`,
        },
      })
    );

    let store: StoreConfig | null = null;
    const products: any[] = [];

    (result.Items as any[])?.forEach((item) => {
      if (item.SK === "CONFIG") {
        store = item as StoreConfig;
      } else if (item.SK.startsWith("PRODUCT#")) {
        products.push({
          id: item.SK.replace("PRODUCT#", ""),
          title: item.title,
          price: item.price,
          currency: item.currency,
          imageUrl: item.imageUrl,
          description: item.description,
          category: item.category,
          inStock: item.inStock,
          createdAt: item.createdAt,
        });
      }
    });

    return { store, products };
  } catch (error) {
    console.error("Error en consulta estrella de tienda y productos:", error);
    return { store: null, products: [] };
  }
}

/**
 * Retorna la lista completa de tiendas asociadas al correo del propietario.
 */
export async function listStoresByOwner(ownerEmail: string): Promise<StoreConfig[]> {
  try {
    const result = await db.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: "SK = :sk AND ownerEmail = :ownerEmail",
        ExpressionAttributeValues: {
          ":sk": "CONFIG",
          ":ownerEmail": ownerEmail.toLowerCase(),
        },
      })
    );
    return (result.Items as StoreConfig[]) || [];
  } catch (error) {
    console.error("Error al listar tiendas del propietario:", error);
    return [];
  }
}
