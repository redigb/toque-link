# ToqueLink (TapLink) — Submission Details
## Hackathon H0: Hack the Zero Stack with Vercel v0 and AWS Databases

---

## 📝 Project Overview

**ToqueLink** (TapLink) is a highly customizable B2B SaaS platform built to help micro-merchants in Latin America launch a beautiful digital product catalog in under 5 minutes. 

Many small businesses in LATAM rely on messy chats on WhatsApp or Instagram to sell. ToqueLink bridges this gap: merchants get a unique link (e.g., `toquelink.app/demo`) where customers can browse inventory, add items to a lightweight cart, and send a structured order back to the seller via WhatsApp. 

It is built on a single-table DynamoDB design that serves the entire catalog in a single network query, backed by Vercel's Edge/Serverless functions and direct-to-S3 uploads.

---

## 🔑 Test Credentials (for Judges)

To test the administration dashboard and live customization, use the pre-seeded judge account:

* **Demo Catalog URL**: `http://localhost:3000/demo` (or the deployed public Vercel URL)
* **Login URL**: `http://localhost:3000/login`
* **Test Email**: `judge@taplink.app`
* **Test Password**: `password123`

---

## 🛠️ Step-by-Step Testing Guide

### 1. View the Public Catalog
1. Navigate to the public link: `toquelink.app/demo`.
2. Notice the instant load speed. It fetches both the merchant's theme settings and all active products in **one unified query** to DynamoDB.
3. Browse products, filter by categories (e.g., Café, Dulces, Despensa), and click any product to view its details.
4. Add items to the cart. Click the floating cart button, fill out the buyer form, and click "Send Order to WhatsApp" to verify the structured message generation.

### 2. Manage the Inventory
1. Go to `toquelink.app/login` and log in with the test credentials above.
2. Navigate to **Mis Productos** (Products).
3. Add a new product or edit an existing one.
4. Upload a product image. Notice the loader indicating the image is being uploaded directly to **Amazon S3** via a Presigned URL.
5. Save the changes. Open your catalog in another tab to verify the layout has updated immediately (demonstrating Vercel's cache invalidation `revalidatePath` in action).

### 3. Customize the Theme
1. Navigate to **Personalizar Tema** (Design) in the dashboard.
2. Modify the **Color de Acento** (accent color) using the color picker.
3. Choose a different **Estilo de Tarjeta** (glassmorphism, flat, or outline).
4. Modify the welcome message.
5. Look at the **Previsualización en Vivo** (Live Phone Preview) on the right to see the styles applied in real-time.
6. Click **Guardar Cambios** to persist the theme in DynamoDB and invalidate the Edge cache.

### 4. Billing and Pro Subscriptions (Demo/Sandbox)
1. Go to **Suscripción / Pagos** (Billing).
2. For accounts in the `FREE` plan, you will see a banner listing Pro features.
3. Click "Upgrade a Plan Pro" to initialize **Stripe Checkout (Test Mode)**.
4. You will be redirected to Stripe. Complete the simulation payment using a test card (e.g., `4242 4242 4242 4242`).
5. After payment, Stripe redirects you back to the billing dashboard, which now displays a premium "Membresía Pro Activa" badge, unlocking unlimited product uploads.

---

## 📸 Required Deliverables Checklist

- [ ] **Working public deployment URL** (Vercel).
- [ ] **Architecture Diagram** (Copy contents of `ARCHITECTURE.md` into Excalidraw).
- [ ] **Consola AWS / Vercel Storage Screenshot**: Capture the `TapLink` table inside Vercel Storage dashboard or AWS Console showing the PK/SK layout as evidence of the AWS Database integration.
- [ ] **Vercel Team ID**: Found in Vercel Settings -> General.
- [ ] **3-minute Video Link**: YouTube video demonstrating:
  1. Creating a store/slug.
  2. Uploading a product (S3 integration).
  3. Modifying colors and previewing (DynamoDB CONFIG integration).
  4. Placing an order (Checkout flow).
