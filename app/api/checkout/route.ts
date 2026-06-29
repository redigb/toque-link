import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import type Stripe from "stripe";

async function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY || "";
  const { default: Stripe } = await import("stripe");
  return new Stripe(key, {
    apiVersion: "2025-01-27.accredited-buyer" as any,
  });
}


export async function POST(request: NextRequest) {
  // 1. Validar la sesión del comerciante
  const merchantSession = await getSession();
  if (!merchantSession) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey || stripeKey.startsWith("sk_test_tu")) {
    return NextResponse.json(
      {
        error:
          "Stripe is disabled in this installation.",
      },
      { status: 503 }
    );
  }
   
  const stripe = await getStripe();
  
  try {
    // 2. Crear sesión de Stripe Checkout usando price_data para recurrencia mensual
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "ToqueLink Pro Plan",
              description:
                "Unlimited products, advanced visual themes and native metrics.",
            },
            unit_amount: 800, // $8.00 USD
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${appUrl}/dashboard/billing?checkout=success`,
      cancel_url: `${appUrl}/dashboard/billing?checkout=cancel`,
      subscription_data: {
        metadata: {
          storeSlug: merchantSession.storeSlug,
        },
      },
      metadata: {
        storeSlug: merchantSession.storeSlug,
      },
    });

    if (!checkoutSession.url) {
      throw new Error("Could not generate the Stripe URL.");
    }

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error: any) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: error.message || "Error processing payment." },
      { status: 500 }
    );
  }
}
