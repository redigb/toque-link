import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

// Evita recrear múltiples instancias del cliente en desarrollo debido al Hot Reloading de Next.js
const globalForDynamo = globalThis as unknown as {
  dynamoClient: DynamoDBClient | undefined;
  dbClient: DynamoDBDocumentClient | undefined;
};

const client =
  globalForDynamo.dynamoClient ??
  new DynamoDBClient({
    region: process.env.AWS_REGION || "us-east-1",
    credentials:
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined, // Vercel inyecta automáticamente variables de entorno globales en producción
  });

if (process.env.NODE_ENV !== "production") {
  globalForDynamo.dynamoClient = client;
}

export const db =
  globalForDynamo.dbClient ??
  DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      convertEmptyValues: true,
      removeUndefinedValues: true, // Importante para evitar errores en DynamoDB al guardar campos vacíos
      convertClassInstanceToMap: true,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDynamo.dbClient = db;
}
