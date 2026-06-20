# BRIEFING TÉCNICO — TAPLINK (ToqueLink)
## Hackathon H0: Hack the Zero Stack with Vercel v0 and AWS Databases
**Versión 1.0 — 11 de junio de 2026 | Documento de investigación y plan de ejecución**

---

## 1. RESUMEN EJECUTIVO

TapLink es una plataforma SaaS B2B que permite a microcomercios de Latinoamérica crear catálogos digitales dinámicos, altamente personalizables y publicables mediante un enlace único (ej. `taplink.app/tienda-juan`). El MVP para la hackathon se enfoca exclusivamente en: (a) panel de administración del comerciante, (b) catálogo público renderizado a alta velocidad, (c) personalización visual por tenant, y (d) flujo de pedidos directo (sin pasarela de pagos en esta fase).

**Track elegido:** Track 2 — Monetizable B2B App (premio: $10,000 USD + $10,000 en créditos AWS para primer lugar).

**Stack obligatorio:** Amazon DynamoDB (backend primario) + Next.js desplegado en Vercel (frontend), con generación de UI asistida por v0.

**Fecha límite de entrega:** 29 de junio de 2026, 5:00 pm PT (7:00 pm hora Perú). Quedan **18 días**.

---

## 2. ANÁLISIS DEL HACKATHON

### 2.1 Fechas críticas

| Hito | Fecha | Hora Perú (UTC-5) |
|---|---|---|
| Solicitud de créditos AWS ($100) y v0 ($30) | 26 jun 2026, 12:00 pm PT | 2:00 pm |
| Cierre del periodo de envío (Submission) | 29 jun 2026, 5:00 pm PT | 7:00 pm |
| Periodo de evaluación (Judging) | 30 jun – 24 jul 2026 | — |
| Redención de créditos v0 | hasta 13 jul 2026 | — |
| Anuncio de ganadores | ~31 jul 2026 | — |

### 2.2 Requisitos de proyecto (obligatorios)

1. **Base de datos AWS como backend primario:** Aurora PostgreSQL, Aurora DSQL o DynamoDB. **Decisión: DynamoDB** (ver sección 5).
2. **Frontend desplegado en Vercel o v0.app.**
3. **Funcionalidad real:** el proyecto debe instalarse y ejecutarse de forma consistente, y funcionar tal como se muestra en el video y la descripción. Los jueces deben poder acceder a un proyecto en funcionamiento (working demo). **No basta con maquetas o pantallas estáticas.**
4. **Proyectos preexistentes:** dado que ToqueLink tiene historia previa, la integración AWS Databases + Vercel debe haberse realizado **después del 27 de mayo de 2026**, y la submission debe explicar qué se actualizó significativamente durante el periodo. Conviene mantener un historial de commits limpio en GitHub como evidencia.
5. **Integraciones de terceros:** permitidas si se cuenta con licencia/autorización (aplica a SDKs, fuentes, librerías open source).

### 2.3 Entregables de la submission (checklist)

- [ ] Proyecto funcional desplegado en Vercel (link público).
- [ ] Descripción de texto en inglés (features y funcionalidad).
- [ ] Video demo < 3 minutos, público en YouTube: debe explicar la base de datos AWS usada y mostrar el proyecto funcionando en el dispositivo objetivo. Sin marcas registradas ni música con copyright.
- [ ] Declaración de la(s) base(s) de datos utilizada(s).
- [ ] Diagrama de arquitectura (conexión frontend → backend).
- [ ] Link al proyecto publicado en Vercel.
- [ ] Screenshot que pruebe el uso de la base de datos AWS (consola AWS mostrando la tabla DynamoDB, o configuración de Storage en Vercel) — regla actualizada el 10/06/26.
- [ ] Vercel Team ID.
- [ ] Instrucciones de prueba (si hay login, incluir credenciales de prueba).
- [ ] Todo el material en inglés o con traducción al inglés.
- [ ] (Bonus) 1 a 3 piezas de contenido público (+0.2 c/u, máx. +0.6): blog en dev.to / builder.aws.com / medium / video YouTube, con la frase de que fue creado para la hackathon y hashtag #H0Hackathon.

### 2.4 Criterios de evaluación (peso igual, escala 1–5 + bonus 0.6)

1. **Technical Implementation:** integración pensada de DynamoDB (modelo de datos deliberado, no genérico), despliegue Vercel más allá de lo básico, arquitectura limpia y mantenible.
2. **Design:** UX intuitiva, frontend diseñado en relación con el backend, coherencia full-stack.
3. **Impact & Real-World Applicability:** problema real para una audiencia real; viabilidad de shipping.
4. **Originality:** insight genuino sobre lo que es posible con este stack.

**Implicación estratégica:** el single-table design de DynamoDB con theming dinámico por tenant ataca directamente los criterios 1 y 2; el enfoque en microcomercios LATAM ataca el criterio 3; la personalización visual server-side renderizada ataca el 4.

---

## 3. HALLAZGO CLAVE DEL RESEARCH: LA NUEVA INTEGRACIÓN VERCEL–AWS

Esto es lo que la regla actualizada del 10/06/26 llama "the new integration", y conviene usarla porque es exactamente lo que el sponsor quiere ver demostrado:

- Desde diciembre de 2025, Aurora PostgreSQL, Aurora DSQL y DynamoDB están disponibles **nativamente en el Vercel Marketplace**: se puede aprovisionar una tabla DynamoDB directamente desde el dashboard de Vercel, eligiendo región y plan, sin tocar la consola de AWS.
- Vercel **inyecta automáticamente las variables de entorno y credenciales** en el proyecto (sin configurar IAM ni secrets a mano). También se puede vincular una cuenta AWS existente mediante delegación temporal de permisos IAM.
- **v0 también soporta la integración:** puede aprovisionar y conectar la base de datos AWS automáticamente mientras construye la app.
- Las cuentas AWS nuevas creadas desde Vercel incluyen un plan starter gratuito y $100 en créditos válidos hasta 6 meses (independientes de los $100 promocionales del formulario de la hackathon).
- Regiones disponibles: us-east-1 (N. Virginia), us-east-2 (Ohio), us-west-2 (Oregon), eu-west-1, eu-central-1, ap-northeast-1, ap-south-1. **Recomendación: us-east-1** (menor latencia desde Vercel y desde Perú, y región por defecto del ecosistema).
- Ventaja de latencia: las funciones de Vercel corren sobre infraestructura AWS, por lo que función y base de datos quedan en los mismos data centers.

**Decisión recomendada:** aprovisionar DynamoDB vía Vercel Marketplace (o dejar que v0 lo haga). Esto simplifica credenciales, genera el screenshot de "Vercel Storage Configuration" requerido, y demuestra dominio del flujo "Zero Stack" que da nombre a la hackathon.

---

## 4. DEFINICIÓN DEL PRODUCTO MVP

### 4.1 Alcance INCLUIDO (in-scope)

1. **Onboarding del comerciante:** registro simple (email + nombre de tienda → genera slug único).
2. **Dashboard B2B (privado):** CRUD de productos (nombre, precio, moneda, imagen URL, descripción, categoría, stock disponible sí/no), editor de identidad visual (color de acento, estilo de tarjeta, logo, mensaje de bienvenida), vista previa en vivo.
3. **Catálogo público (por slug):** página `/{storeSlug}` renderizada server-side con la configuración visual del tenant, grid de productos con filtro por categoría, ficha de producto, botón de pedido.
4. **Flujo de pedido directo:** carrito ligero → genera pedido en DynamoDB + mensaje preformateado de WhatsApp al vendedor. (Cumple la regla de funcionalidad sin la complejidad de una pasarela.)
5. **Panel de pedidos:** el comerciante ve los pedidos entrantes en su dashboard.
6. **Modelo freemium estructurado en datos:** plan Free (límite de 15 productos, personalización básica) vs. plan Pro (ilimitado + theming completo + métricas de visitas). El gating se implementa en código aunque el cobro de la suscripción sea simulado.
7. **Contador de visitas por catálogo** (métrica simple con update atómico en DynamoDB — demuestra uso idiomático de la base de datos).

### 4.2 Alcance EXCLUIDO (out-of-scope, fase 2 post-hackathon)

Pasarela de pagos real (Mercado Pago / Stripe), facturación electrónica SUNAT, dominios personalizados, multi-idioma del catálogo, app móvil nativa, notificaciones push.

### 4.3 Propuesta de valor (para la descripción en inglés)

"TapLink lets any micro-merchant in Latin America launch a beautiful, branded product catalog in under 5 minutes — no code, no app store, just a link. Built on DynamoDB single-table design for millisecond reads at any scale, deployed globally on Vercel."

---

## 5. DECISIÓN DE BASE DE DATOS: DYNAMODB

| Criterio | DynamoDB | Aurora Serverless v2 | Aurora DSQL |
|---|---|---|---|
| Costo en reposo | $0 (free tier perpetuo: 25 GB, 25 RCU/WCU) | Costo mínimo de cómputo base (~$40–50/mes) | Escala a cero, pero producto más nuevo |
| Conexiones desde serverless | HTTP vía SDK, sin pool de conexiones | Requiere RDS Proxy o Data API para no agotar conexiones | Conexión PostgreSQL |
| Fit con datos del MVP | Ideal: documentos JSON flexibles (config visual, productos) | Mejor para joins relacionales complejos | Ídem |
| Latencia de lectura | Milisegundos de un dígito | Buena | Buena |
| Madurez de documentación | Máxima | Máxima | Menor (lanzado 2024-2025) |

**Conclusión:** DynamoDB en modo **on-demand (pay-per-request)** es la opción más económica, más segura operativamente y la que mejor narrativa técnica ofrece para el criterio de Technical Implementation, siempre que el modelo de datos demuestre diseño deliberado (sección 6).

---

## 6. MODELO DE DATOS: SINGLE-TABLE DESIGN

Una sola tabla `TapLink` con claves genéricas. Esto es lo que los jueces consideran "a data model that reflects a deliberate architectural choice".

### 6.1 Esquema de claves

| Entidad | PK | SK | Atributos principales |
|---|---|---|---|
| Tienda (config) | `STORE#{slug}` | `CONFIG` | name, ownerEmail, plan (FREE/PRO), theme {accentColor, cardStyle, logoUrl, welcomeMsg}, createdAt, visitCount |
| Producto | `STORE#{slug}` | `PRODUCT#{ulid}` | title, price, currency, imageUrl, description, category, inStock, createdAt |
| Pedido | `STORE#{slug}` | `ORDER#{ulid}` | items[], total, buyerName, buyerPhone, status (NEW/SEEN/DONE), createdAt |
| Usuario (lookup) | `USER#{email}` | `PROFILE` | storeSlug, passwordHash (o magic link token), createdAt |

Usar **ULID** en lugar de UUID para los SK de productos y pedidos: son lexicográficamente ordenables por tiempo, así que un `Query` con `begins_with(SK, 'ORDER#')` + `ScanIndexForward: false` devuelve los pedidos más recientes primero sin índice adicional.

### 6.2 Patrones de acceso (access patterns)

1. **Render del catálogo público (la query estrella):** `Query PK = STORE#{slug}` → devuelve CONFIG + todos los PRODUCT# **en una sola llamada**. Un solo round-trip a la base de datos para renderizar toda la página. Este es el argumento técnico central del video demo.
2. Dashboard: misma query, filtrando ORDER# con una segunda query `begins_with(SK, 'ORDER#')`.
3. Login: `GetItem PK = USER#{email}, SK = PROFILE`.
4. Crear pedido: `PutItem` + `UpdateItem` atómico sobre CONFIG para incrementar contador de pedidos.
5. Contador de visitas: `UpdateItem` con expresión `ADD visitCount :one` (operación atómica nativa, sin race conditions).
6. Verificación de slug disponible: `GetItem` condicional con `attribute_not_exists(PK)` al crear la tienda (previene colisiones).

### 6.3 GSI opcional (si sobra tiempo)

`GSI1: PK = plan, SK = createdAt` para un mini panel "admin" que liste tiendas por plan — útil para mostrar la dimensión SaaS en el video, pero no crítico.

### 6.4 Límites y gating del plan Free

El límite de 15 productos se valida en la Server Action de creación: query con `Select: COUNT` sobre `begins_with(SK, 'PRODUCT#')` y rechazo si `plan = FREE && count >= 15`. Es barato y demuestra lógica de negocio sobre el modelo de datos.

---

## 7. ARQUITECTURA TÉCNICA

### 7.1 Diagrama (reproducir en draw.io / Excalidraw para la submission)

```
┌─────────────────────────────────────────────────────────────┐
│                        VERCEL (Edge + Serverless)            │
│                                                              │
│  ┌────────────────┐   ┌─────────────────┐   ┌────────────┐  │
│  │ Catálogo       │   │ Dashboard B2B    │   │ Auth       │  │
│  │ /{storeSlug}   │   │ /dashboard       │   │ /login     │  │
│  │ RSC + ISR      │   │ RSC + Server     │   │ Server     │  │
│  │ (revalidate    │   │ Actions          │   │ Actions +  │  │
│  │  on-demand)    │   │                  │   │ cookies    │  │
│  └───────┬────────┘   └───────┬─────────┘   └─────┬──────┘  │
│          │                    │                    │         │
│          └──────────┬─────────┴────────────────────┘         │
│                     │  @aws-sdk/lib-dynamodb                 │
│                     │  (credenciales inyectadas por la       │
│                     │   integración Vercel Marketplace)      │
└─────────────────────┼────────────────────────────────────────┘
                      │ HTTPS (us-east-1, misma región)
            ┌─────────▼──────────┐
            │  Amazon DynamoDB   │
            │  Tabla: TapLink    │
            │  Single-table      │
            │  On-demand mode    │
            └────────────────────┘
```

### 7.2 Decisiones de arquitectura (para narrar en la descripción)

1. **Next.js 15 App Router + React Server Components:** el catálogo público se renderiza en el servidor con los datos del tenant; el HTML llega listo, sin spinner. SEO y velocidad percibida máximos.
2. **ISR con revalidación on-demand:** la página del catálogo se cachea estáticamente; cuando el comerciante edita un producto, la Server Action llama `revalidatePath('/' + slug)`. Resultado: lecturas de DynamoDB mínimas + páginas servidas desde el edge cache de Vercel. Esto es "Vercel deployment beyond a basic setup" textual del criterio de evaluación.
3. **Server Actions en lugar de API Routes** para todo el CRUD: menos superficie de código, validación con Zod en el borde servidor, sin exponer endpoints públicos innecesarios.
4. **Theming dinámico server-side:** la config visual del tenant se lee de DynamoDB y se inyecta como CSS custom properties en el `<div>` raíz del catálogo (`style={{'--accent': theme.accentColor}}`). El sistema de diseño base (fondos slate/sage, tarjetas glassmorphism) permanece fijo; solo los acentos varían por tenant. Una arquitectura multi-tenant visual sin recompilar nada.
5. **Auth minimalista:** sesión con cookie firmada (iron-session o jose JWT) y middleware de Next.js protegiendo `/dashboard`. Sin NextAuth para no agregar complejidad innecesaria al MVP; documentar la decisión.
6. **Imágenes:** en el MVP, URL externa (el comerciante pega un link, p. ej. de su Google Drive público o Imgur) + `next/image` con remotePatterns. Subida directa a S3 queda para fase 2 (mencionar en "what's next").

### 7.3 Estructura de carpetas propuesta

```
/app
  /page.tsx                 → landing + registro
  /login/page.tsx
  /dashboard
    /page.tsx               → resumen + pedidos
    /products/page.tsx      → CRUD productos
    /design/page.tsx        → editor de tema + preview
  /[storeSlug]
    /page.tsx               → catálogo público (RSC + ISR)
    /p/[productId]/page.tsx → ficha de producto
/lib
  /db.ts                    → cliente DocumentClient singleton
  /repos
    /stores.ts /products.ts /orders.ts  → funciones de acceso a datos
  /actions                  → Server Actions (Zod + revalidate)
  /session.ts
/components                 → UI generada con v0 y refinada
```

---

## 8. STACK TECNOLÓGICO

| Capa | Tecnología | Notas |
|---|---|---|
| Framework | Next.js 15 (App Router) | TypeScript estricto |
| UI | Tailwind CSS + componentes v0 (shadcn/ui base) | Generación inicial con v0, refinamiento manual |
| Validación | Zod | En todas las Server Actions |
| DB SDK | @aws-sdk/client-dynamodb + @aws-sdk/lib-dynamodb | DocumentClient para trabajar con JSON nativo |
| IDs | ulid (paquete npm) | Orden temporal en SK |
| Sesión | jose (JWT) o iron-session | Cookie httpOnly |
| Despliegue | Vercel (proyecto conectado a GitHub) | Deploy automático por push |
| Aprovisionamiento DB | Vercel Marketplace → DynamoDB | Variables de entorno automáticas |

---

## 9. SEGURIDAD Y CREDENCIALES

1. Si se usa la integración del Marketplace, **no manejar access keys manualmente**: Vercel inyecta las credenciales. Si se opta por cuenta AWS propia, crear un usuario IAM con política mínima (solo `dynamodb:GetItem, PutItem, UpdateItem, DeleteItem, Query` sobre el ARN de la tabla `TapLink`) — nunca usar credenciales root.
2. Variables de entorno solo en Vercel (Production/Preview); `.env.local` en `.gitignore`.
3. Sanitizar el slug de tienda (regex `^[a-z0-9-]{3,30}$`) para prevenir inyección en rutas.
4. Rate limiting básico en la acción de creación de pedidos (por IP, con un contador en memoria o en la propia tabla) para que la demo pública no sea vandalizable durante el Judging Period (los jueces tendrán acceso libre hasta el 24 de julio).
5. Para el testing de los jueces: crear una cuenta demo (`judge@taplink.app` / password documentado en las testing instructions) con una tienda precargada con productos de ejemplo.

---

## 10. MODELO DE NEGOCIO (PARA EL CRITERIO DE IMPACTO)

**Mercado:** en Latinoamérica la inmensa mayoría de microcomercios vende por WhatsApp e Instagram sin catálogo estructurado; las soluciones existentes (Shopify, Tiendanube) tienen fricción de precio y configuración alta para este segmento.

**Monetización SaaS:** Free (15 productos, marca TapLink visible) → Pro ~$5–8 USD/mes (ilimitado, theming completo, métricas, sin marca). El precio bajo es deliberado: el volumen del segmento es el argumento de escala, y DynamoDB on-demand mantiene el costo marginal por tenant cercano a cero — esa correspondencia entre modelo de negocio y arquitectura es un punto fuerte para narrar ante los jueces.

**Roadmap post-hackathon (mencionar en "What's next"):** pasarela de pagos regional (Mercado Pago), facturación electrónica, dominios propios. Refuerza "potentially shippable".

---

## 11. PLAN DE TRABAJO (11 → 29 DE JUNIO)

| Fase | Días | Entregable |
|---|---|---|
| **F0. Setup** | 11–12 jun | Repo GitHub + proyecto Next.js + deploy "hello world" en Vercel + DynamoDB aprovisionado vía Marketplace + screenshot de evidencia tomado desde ya. Solicitar créditos en el formulario HOY. |
| **F1. Datos** | 13–14 jun | `lib/db.ts`, repos de stores/products/orders, seed script con tienda demo. Probar las 6 access patterns en local. |
| **F2. Dashboard** | 15–18 jun | Auth simple + CRUD de productos con Server Actions + editor de tema con preview. UI generada con v0 y refinada. |
| **F3. Catálogo público** | 19–21 jun | Página por slug con RSC + ISR + theming por CSS variables + ficha de producto + contador de visitas. |
| **F4. Pedidos** | 22–23 jun | Carrito ligero → pedido en DynamoDB + link de WhatsApp + panel de pedidos. |
| **F5. Pulido** | 24–25 jun | Estados vacíos, loading, responsive móvil (los catálogos se verán mayormente en celular), datos demo atractivos con fotos reales de productos. |
| **F6. Submission** | 26–28 jun | Video 3 min (guion abajo), diagrama de arquitectura, descripción en inglés, testing instructions, blog post bonus en dev.to, formulario Devpost completo. |
| **Buffer** | 29 jun | Margen para imprevistos. **No entregar el último minuto.** |

### 11.1 Guion del video (2:45)

1. 0:00–0:20 — El problema: microcomercios LATAM vendiendo por chat sin catálogo (1 frase + pantalla).
2. 0:20–1:10 — Demo del flujo: crear tienda → subir 3 productos → personalizar color → link público funcionando en un celular.
3. 1:10–1:50 — La arquitectura: diagrama + explicación explícita de DynamoDB single-table ("the entire public catalog renders from a single Query against one partition") y del aprovisionamiento vía Vercel Marketplace. **Obligatorio explicar la base de datos en el video.**
4. 1:50–2:25 — Pedido en vivo: comprador arma pedido → llega al panel del vendedor.
5. 2:25–2:45 — Modelo de negocio en una frase + "what's next".

Narración en inglés (o en español con subtítulos en inglés + traducción escrita adjunta, permitido por las reglas).

---

## 12. RIESGOS Y MITIGACIONES

| Riesgo | Probabilidad | Mitigación |
|---|---|---|
| Regla "New & Existing": jueces consideran que el proyecto es preexistente | Media | Repo nuevo creado después del 27 may; commits frecuentes con mensajes claros; párrafo en la submission explicando que la integración AWS+Vercel y el MVP de catálogos son trabajo nuevo del Submission Period |
| Quedarse sin tiempo (F2 suele desbordarse) | Alta | Si el 18 jun el dashboard no está completo, recortar: editor de tema reducido a solo color de acento; el catálogo público es innegociable |
| Costos AWS inesperados | Baja | DynamoDB on-demand + free tier; configurar AWS Budget alert a $5 |
| Demo vandalizada durante el Judging Period | Media | Cuenta demo separada de la tienda "vitrina"; rate limiting; backup del seed para restaurar |
| Video rechazado por música con copyright | Baja | Usar música libre (YouTube Audio Library) o sin música |
| Créditos agotados ("while supplies last") | Media | Solicitar el formulario de créditos HOY, no esperar al 26 |

---

## 13. PRESUPUESTO ESTIMADO

| Concepto | Costo |
|---|---|
| DynamoDB (free tier + on-demand, tráfico de demo) | $0 |
| Vercel Hobby (suficiente para la demo) | $0 |
| v0 ($30 en créditos del evento) | $0 |
| Dominio opcional (taplink.app o similar) | ~$10–20/año (opcional; el subdominio *.vercel.app es válido) |
| **Total efectivo necesario** | **≈ $0** |

---

## 14. PROMPTS INICIALES PARA v0 (en inglés)

**Prompt A — Catálogo público:**
"Create a mobile-first public product catalog page for a SaaS called TapLink. Dark slate background, glassmorphism product cards with subtle blur, bold typography for product names and prices. The accent color must come from a CSS variable --accent (used on the order button, category pills, and card borders on hover). Include: store header with logo and welcome message, horizontal category filter pills, responsive product grid (2 columns mobile, 4 desktop), and a floating cart button. Next.js App Router, Tailwind, TypeScript."

**Prompt B — Dashboard:**
"Create a clean B2B admin dashboard for merchants: sidebar navigation (Overview, Products, Orders, Design), a products table with add/edit/delete via a slide-over form (name, price, currency, image URL, description, category, in-stock toggle), an orders list with status badges (NEW/SEEN/DONE), and a Design page with a color picker plus live phone-frame preview of the catalog. Same slate/glassmorphism design language. Next.js App Router, Tailwind, TypeScript, shadcn/ui."

**Prompt C — Landing:**
"Create a landing page for TapLink: 'Launch your product catalog in 5 minutes'. Hero with a phone mockup of a catalog, 3 feature cards (No-code setup, Custom branding, Direct WhatsApp orders), pricing section Free vs Pro, and a signup form (email + store name with live slug preview taplink.app/{slug})."

---

## 15. PRÓXIMA ACCIÓN INMEDIATA (HOY, 11 JUN)

1. Llenar el formulario de créditos AWS/v0 (cierra 26 jun, pero hay stock limitado).
2. Crear repo `taplink` en GitHub + `npx create-next-app@latest` + primer push.
3. Conectar repo a Vercel y verificar deploy.
4. Desde el dashboard de Vercel → Marketplace → AWS → aprovisionar DynamoDB en us-east-1.
5. Tomar el screenshot de la Storage Configuration (evidencia para la submission).
6. Anotar el Vercel Team ID (Settings → General).

---

## 16. REFERENCIAS

- Reglas oficiales H0: H01.devpost.com
- Anuncio integración AWS Databases en Vercel Marketplace: vercel.com/blog/aws-databases-are-now-live-on-the-vercel-marketplace-and-v0
- Anuncio AWS: aws.amazon.com/about-aws/whats-new/2025/12/aws-databases-are-available-on-the-vercel
- Blog AWS sobre la H0 y la integración: aws.amazon.com/blogs/database/ai-native-full-stack-web-apps-with-vercel-and-aws-databases/
- DynamoDB single-table design: docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html
- Formulario de créditos: https://forms.gle/ozhbhvaXAxHxu3kMA (antes del 26 jun, 12pm PT)
