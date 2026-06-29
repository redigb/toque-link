import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, getAwsCredentials, requireS3BucketName } from "./env";

const globalForS3 = globalThis as unknown as {
  s3Client: S3Client | undefined;
};

export const s3 =
  globalForS3.s3Client ??
  new S3Client({
    region: env.awsRegion,
    credentials: getAwsCredentials(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForS3.s3Client = s3;
}

/**
 * Genera una URL firmada (Presigned URL) para permitir que el cliente
 * suba una imagen directamente a S3 mediante una petición PUT.
 */
export async function getPresignedUploadUrl(
  key: string,
  contentType: string
): Promise<string> {
  const bucketName = requireS3BucketName();

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    ContentType: contentType,
  });

  // Expira en 5 minutos (300 segundos)
  return await getSignedUrl(s3, command, { expiresIn: 300 });
}

/**
 * Retorna la URL pública de lectura de un objeto en S3.
 */
export function getPublicUrl(key: string): string {
  const bucketName = requireS3BucketName();
  return `https://${bucketName}.s3.${env.awsRegion}.amazonaws.com/${key}`;
}
