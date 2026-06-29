import { NextRequest, NextResponse } from "next/server";
import { updateStoreSubscription } from "@/lib/repos/stores";
import type Stripe from "stripe";

async function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY || "";
  const { default: Stripe } = await import("stripe");
  return new Stripe(key, {
    apiVersion: "2025-01-27.accredited-buyer" as any,
  });
}

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret || stripeKey.startsWith("sk_test_tu")) {
    return NextResponse.json(
      { error: "Stripe está deshabilitado en esta instalación." },
      { status: 503 }
    );
  }

  const stripe = await getStripe();
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") || "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`❌ Error de validación de firma de webhook: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Procesar evento
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const storeSlug = session.metadata?.storeSlug;
        const subscriptionId = session.subscription as string;

        if (storeSlug && subscriptionId) {
          console.log(`✅ Suscripción Pro completada para la tienda: ${storeSlug}`);
          await updateStoreSubscription(storeSlug, "active", "PRO", subscriptionId);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const storeSlug = subscription.metadata?.storeSlug;

        if (storeSlug) {
          console.log(`⚠️ Suscripción cancelada para la tienda: ${storeSlug}. Degradando a FREE.`);
          await updateStoreSubscription(storeSlug, "canceled", "FREE", undefined);
        }
        break;
      }

      default:
        console.log(`ℹ️ Evento no manejado en este MVP: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error al procesar webhook en base de datos:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
