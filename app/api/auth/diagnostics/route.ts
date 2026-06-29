import { NextResponse } from "next/server";
import { env, isGoogleAuthConfigured } from "@/lib/env";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = env.nextAuthUrl || url.origin;

  return NextResponse.json({
    googleConfigured: isGoogleAuthConfigured(),
    nextAuthUrl: env.nextAuthUrl || null,
    requestOrigin: url.origin,
    requiredGoogleRedirectUri: `${origin}/api/auth/callback/google`,
    usingAuthGoogleId: Boolean(process.env.AUTH_GOOGLE_ID),
    usingGoogleClientId: Boolean(process.env.GOOGLE_CLIENT_ID),
    note: "Registra exactamente requiredGoogleRedirectUri en Google Cloud Console. Si hay GOOGLE_CLIENT_ID y AUTH_GOOGLE_ID, el proyecto prioriza AUTH_GOOGLE_ID.",
  });
}
