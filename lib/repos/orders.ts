import { db } from "../db";
import { QueryCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { ulid } from "ulid";
import { env } from "../env";

const TABLE_NAME = env.dynamoTableName;

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  buyerName: string;
  buyerPhone: string;
  status: "NEW" | "SEEN" | "DONE";
  createdAt: string;
}

/**
 * Registra un pedido en la base de datos.
 */
export async function createOrder(
  slug: string,
  data: Omit<Order, "id" | "status" | "createdAt">
): Promise<Order> {
  const id = ulid();
  const createdAt = new Date().toISOString();

  const newOrder: Order = {
    id,
    status: "NEW",
    createdAt,
    ...data,
  };

  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: `ORDER#${id}`,
        items: newOrder.items,
        total: newOrder.total,
        buyerName: newOrder.buyerName,
        buyerPhone: newOrder.buyerPhone,
        status: newOrder.status,
        createdAt: newOrder.createdAt,
      },
    })
  );

  return newOrder;
}

/**
 * Lista los pedidos de una tienda, devolviendo los más recientes primero
 * gracias a ScanIndexForward: false.
 */
export async function listOrders(slug: string): Promise<Order[]> {
  try {
    const result = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `STORE#${slug.toLowerCase()}`,
          ":skPrefix": "ORDER#",
        },
        ScanIndexForward: false, // Trae los ULIDs más recientes primero
      })
    );

    return (
      (result.Items as any[])?.map((item) => ({
        id: item.SK.replace("ORDER#", ""),
        items: item.items,
        total: item.total,
        buyerName: item.buyerName,
        buyerPhone: item.buyerPhone,
        status: item.status,
        createdAt: item.createdAt,
      })) || []
    );
  } catch (error) {
    console.error("Error al listar pedidos:", error);
    return [];
  }
}

/**
 * Actualiza el estado de un pedido específico.
 */
export async function updateOrderStatus(
  slug: string,
  orderId: string,
  status: "NEW" | "SEEN" | "DONE"
): Promise<void> {
  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `STORE#${slug.toLowerCase()}`,
        SK: `ORDER#${orderId}`,
      },
      UpdateExpression: "SET #status = :status",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":status": status,
      },
    })
  );
}
