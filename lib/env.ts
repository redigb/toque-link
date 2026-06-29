const DEFAULT_AWS_REGION = "us-east-1";
const DEFAULT_DYNAMODB_TABLE = "toquelink-tabla-test";

export const env = {
  awsRegion: process.env.AWS_REGION || DEFAULT_AWS_REGION,
  dynamoTableName: process.env.DYNAMODB_TABLE_NAME || DEFAULT_DYNAMODB_TABLE,
  s3BucketName: process.env.AWS_S3_BUCKET_NAME,
  sessionSecret:
    process.env.AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "secreto_por_defecto_de_al_menos_32_bytes_para_jwt_firmado",
  nextAuthUrl: process.env.NEXTAUTH_URL || process.env.AUTH_URL,
  googleClientId: process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET,
};

export function getAwsCredentials() {
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    return undefined;
  }

  return {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

export function requireS3BucketName(): string {
  if (!env.s3BucketName) {
    throw new Error("AWS_S3_BUCKET_NAME no esta configurada en las variables de entorno.");
  }

  return env.s3BucketName;
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(env.googleClientId && env.googleClientSecret && env.nextAuthUrl && env.sessionSecret);
}
