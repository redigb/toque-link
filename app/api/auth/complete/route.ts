import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { getUserByEmail } from "@/lib/repos/users";
import { createSession } from "@/lib/session";

export async function GET(request: Request) {
  const authSession = await getServerSession(authOptions);
  const email = authSession?.user?.email?.toLowerCase().trim();
  const url = new URL(request.url);

  if (!email) {
    return NextResponse.redirect(new URL("/login?auth=google-error", url.origin));
  }

  const user = await getUserByEmail(email);
  if (!user) {
    const registerUrl = new URL("/login", url.origin);
    registerUrl.searchParams.set("tab", "register");
    registerUrl.searchParams.set("email", email);
    registerUrl.searchParams.set("auth", "needs-store");
    return NextResponse.redirect(registerUrl);
  }

  await createSession({
    email: user.email,
    storeSlug: user.storeSlug,
  });

  return NextResponse.redirect(new URL("/dashboard", url.origin));
}
