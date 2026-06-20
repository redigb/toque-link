# ToqueLink (TapLink) — Technical Architecture

This document describes the design decisions, data model, and flow of data for ToqueLink, built for the **Hackathon H0: Hack the Zero Stack with Vercel v0 and AWS Databases**.

---

## 🚀 Key Architectural Pillars

1. **Millisecond Speeds with Single-Table Design**: Instead of using multiple tables (Stores, Products, Orders, Users) and performing expensive joins, we model all entities in a single DynamoDB table named `TapLink`. Rendering a public catalog requires **only 1 network round-trip** to AWS.
2. **Serverless S3 Uploads (Presigned URLs)**: Merchants upload product images directly to Amazon S3. The frontend requests a temporary signed URL from our Next.js Server Action and uploads the file directly via PUT. This avoids overloading Vercel Serverless Functions with heavy file streams.
3. **Hybrid SSR + ISR (Incremental Static Regeneration)**: Public catalogs are rendered server-side for SEO and instant loading. We invalidate the CDN cache on-demand using Next.js `revalidatePath` whenever a merchant updates a product or theme.
4. **Zero-Key Marketplace Integration**: We leverage the new native AWS Databases integration on Vercel. Credentials and region settings are injected automatically by the platform, removing the need for manual IAM key rotation or setup.

---

## 🗄️ DynamoDB Single-Table Design

The single table uses generic keys: **PK** (Partition Key) and **SK** (Sort Key).

| Entity | PK | SK | Main Attributes |
|---|---|---|---|
| **Store (Config)** | `STORE#{slug}` | `CONFIG` | `name`, `ownerEmail`, `plan` (FREE/PRO), `theme` {accentColor, cardStyle, logoUrl, welcomeMsg}, `visitCount`, `createdAt` |
| **Product** | `STORE#{slug}` | `PRODUCT#{ulid}` | `title`, `price`, `currency`, `imageUrl`, `description`, `category`, `inStock`, `createdAt` |
| **Order** | `STORE#{slug}` | `ORDER#{ulid}` | `items` [ {productId, title, price, quantity} ], `total`, `buyerName`, `buyerPhone`, `status` (NEW/SEEN/DONE), `createdAt` |
| **User (Lookup)** | `USER#{email}` | `PROFILE` | `storeSlug`, `passwordHash`, `createdAt` |

---

## 💡 The "Star Query" Pattern (Unified Fetch)

To render the public catalog `toquelink.app/{storeSlug}` instantly, we execute a single `Query` command:

* **Query**: `PK = STORE#{storeSlug}`

DynamoDB returns:
1. The **CONFIG** record (theme, store meta, visit count).
2. All **PRODUCT#** records.

We separate these records in memory in a single pass. A single network call populates the entire multi-tenant page.

---

## 🔄 Data Flow Diagrams

```
┌─────────────────────────────────────────────────────────────┐
│                        VERCEL (Edge + Serverless)            │
│                                                              │
│  ┌────────────────┐   ┌─────────────────┐   ┌────────────┐  │
│  │ Public Catalog │   │ B2B Dashboard   │   │ Stripe     │  │
│  │ /{storeSlug}   │   │ /dashboard       │   │ Webhook    │  │
│  │ RSC + ISR      │   │ Server Actions  │   │ /api/wh    │  │
│  └───────┬────────┘   └───────┬─────────┘   └─────┬──────┘  │
│          │                    │                    │         │
│          └──────────┬─────────┴────────────────────┘         │
│                     │  @aws-sdk/lib-dynamodb                 │
│                     │  (Vercel Marketplace Credentials)      │
└─────────────────────┼────────────────────────────────────────┘
                      │ HTTPS (us-east-1)
            ┌─────────▼──────────┐
            │  Amazon DynamoDB   │
            │  Table: TapLink    │
            └────────────────────┘
```

### 1. Image Upload Flow
1. **Frontend** requests a Presigned URL via Server Action.
2. **Next.js** generates the S3 `PutObjectCommand` URL and returns it.
3. **Frontend** uploads the image file directly to **S3** via `PUT`.
4. **S3** returns success.
5. **Frontend** saves the public S3 image URL in DynamoDB via `createProductAction`.

### 2. WhatsApp Checkout Flow
1. **Buyer** adds items to the cart on the public page.
2. **Buyer** clicks checkout and fills in their name and phone.
3. **Frontend** sends the order data to a Server Action.
4. **Server Action** registers the order in DynamoDB (`ORDER#{ulid}`) and returns a pre-formatted WhatsApp redirect link.
5. **Frontend** redirects the buyer to **WhatsApp** to submit the order directly to the merchant.
