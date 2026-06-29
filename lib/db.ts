import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { env, getAwsCredentials } from "./env";

// Evita recrear múltiples instancias del cliente en desarrollo debido al Hot Reloading de Next.js
const globalForDynamo = globalThis as unknown as {
  dynamoClient: DynamoDBClient | undefined;
  dbClient: DynamoDBDocumentClient | undefined;
};

const client =
  globalForDynamo.dynamoClient ??
  new DynamoDBClient({
    region: env.awsRegion,
    credentials: getAwsCredentials(), // Vercel inyecta credenciales si usas Marketplace/Storage integration.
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
