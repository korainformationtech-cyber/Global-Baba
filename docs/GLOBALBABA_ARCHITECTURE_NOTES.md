# Globalbaba Architecture Notes (Phase A Reference)

Ye document Globalbaba ke **Next.js 16.5.1 + Supabase Auth + Prisma (PostgreSQL)** setup ka quick Hinglish reference hai. Jo cheezein abhi Phase A mein bani hain woh live codebase par based hain, aur jo aage banegi woh `[PLANNED - Phase B]` marked hain.

---

## 1. 1-Minute Big Picture

```text
Browser (User)
   |
   v
src/proxy.ts  (Next.js 16 Proxy: Supabase auth cookies refresh + /buyer/* optimistic redirect)
   |
   v
Next.js 16 App Router (cacheComponents: true, partialPrefetching: true)
   |-- <Suspense> + await connection()  (static shell turant aata hai, session/DB request-time par chalta hai)
   |-- src/lib/auth.ts (getCurrentUser / requireBuyer)
   |
   +-----------------------------+-----------------------------+
   |                             |                             |
   v                             v                             v
Supabase Auth               Prisma Client                Auth Routes / Actions
(auth.users)                (src/lib/prisma.ts)          (/login, /signup, /auth/callback,
   |                             |                        src/app/actions/auth.ts)
   | AFTER INSERT trigger        |
   | (on_auth_user_created ->    |
   |  handle_new_auth_user())    |
   +------------->---------------+
                                 |
                                 v
                     PostgreSQL `public.*` tables
             (users, buyer_profiles, rfqs, rfq_quotes, ...)
```

### `.env` vs `.env.local` aur `DATABASE_URL` vs `DIRECT_URL`
- **`.env` (Prisma CLI ke liye)**: `npx prisma migrate` aur `npx prisma db` commands root `.env` file read karti hain.
- **`.env.local` (Next.js runtime ke liye)**: `next dev` aur server routes `.env.local` ko priority dete hain (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `DIRECT_URL`).
- **`DATABASE_URL` (Port `6543` — Transaction Pooler, `?pgbouncer=true`)**: Runtime par Next.js server/Prisma queries handle karta hai taaki serverless/dev HMR mein connections exhaust na hon.
- **`DIRECT_URL` (Port `5432` — Direct / Session Pooler)**: Sirf Prisma CLI migrations (`npx prisma migrate dev`) ke liye use hota hai kyunki PgBouncer transaction pooler DDL/migration locks support nahi karta.

---

## 2. Database Cheat Sheet (All 12 Tables in `prisma/schema.prisma`)

| Table / Model | Kis kaam ka hai (1 line) | Key Relations | Buyer ko dikhega ya hidden? |
| :--- | :--- | :--- | :--- |
| `users` (`User`) | Buyer/Admin identity, language, currency aur country preferences store karta hai (`id` = `auth.users.id`). | 1:1 `BuyerProfile`; 1:N `DeliveryAddress`, `Rfq`, `SourcingThread`, `Order`, `CartItem`, `SavedItem`, `Notification` | **Visible (Own only)** — `id`, `email`, `fullName`, `phone`, preferences |
| `buyer_profiles` (`BuyerProfile`) | B2B company details (`companyName`, `businessType`, `gstNumber`, `taxId`, `verificationStatus`) rakhta hai. | 1:1 `User` (`userId`) | **Visible (Own only)** |
| `delivery_addresses` (`DeliveryAddress`) | Warehouse/factory delivery aur GST billing addresses save karta hai. | N:1 `User` (`userId`) | **Visible (Own only)** |
| `rfqs` (`Rfq`) | Buyer ke equipment Requests for Quotation (`categoryId`, `quantity`, `targetUnitPrice`, `specifications`) store karta hai. | N:1 `User` (`buyerId`); 1:N `RfqQuote`, `SourcingThread`, `Order` | **Visible (Own only)** |
| `rfq_quotes` (`RfqQuote`) | RFQ ke against quote options (`optionLabel`, `unitPrice`, `moq`, `leadTimeDays`) aur internal vendor code rakhta hai. | N:1 `Rfq` (`rfqId`); 1:N `Order` | **Partial** — `optionLabel`, price, MOQ, lead time dikhega; **`internalVendorCode` HIDDEN** |
| `sourcing_threads` (`SourcingThread`) | Buyer aur Globalbaba Sourcing Desk (`deskLabel`) ke beech conversation threads track karta hai. | N:1 `User` (`buyerId`), optional `Rfq`; 1:N `SourcingMessage` | **Visible (Own only)** — hamesha Globalbaba Sourcing Desk ke naam se |
| `sourcing_messages` (`SourcingMessage`) | Har sourcing thread ke individual messages (`BUYER`, `SOURCING_DESK`, `SYSTEM`) aur attachments store karta hai. | N:1 `SourcingThread` (`threadId`), optional `User` (`senderUserId`) | **Visible (Own only)** |
| `orders` (`Order`) | Accepted quotes se bane purchase orders (`orderNumber`, totals, `trackingNumber`, `invoiceUrl`) store karta hai. | N:1 `User` (`buyerId`), optional `Rfq`, `RfqQuote`; 1:N `OrderItem` | **Visible (Own only)** |
| `order_items` (`OrderItem`) | Har order ke line items (`productCode`, `title`, `quantity`, `unitPrice`, `totalPrice`) rakhta hai. | N:1 `Order` (`orderId`) | **Visible (Own only)** |
| `cart_items` (`CartItem`) | Buyer ke persistent shopping cart items DB mein save karta hai. | N:1 `User` (`userId`) | **Visible (Own only)** |
| `saved_items` (`SavedItem`) | Buyer ke bookmarked products, categories, ya sourcing options (`PRODUCT`, `CATEGORY`, `SOURCING_OPTION`) rakhta hai. | N:1 `User` (`userId`) | **Visible (Own only)** |
| `notifications` (`Notification`) | Quote alerts, messages, order updates aur verification alerts track karta hai. | N:1 `User` (`userId`) | **Visible (Own only)** |

> **3 Security Layers in `prisma/supabase_auth_trigger.sql`**
> 1. **Auto-Sync Trigger (`on_auth_user_created` -> `handle_new_auth_user()`)**: Jaise hi Supabase `auth.users` mein naya user banta hai, yeh `SECURITY DEFINER` function automatically `public.users` aur `public.buyer_profiles` mein matching row upsert kar deta hai.
> 2. **Owner-Scoped RLS (`auth.uid()`)**: Sabhi 12 `public` tables par `ENABLE ROW LEVEL SECURITY` on hai aur policies ensure karti hain ki logged-in `authenticated` user sirf apna data dekh/edit kar sake.
> 3. **Column-Level Lock**: `REVOKE SELECT ("internalVendorCode") ON public.rfq_quotes FROM anon, authenticated;` — direct Supabase REST/PostgREST call se bhi `internalVendorCode` leak nahi ho sakta.

---

## 3. Auth & Route Map (What Exists Today — Phase A)

| File / Route | 1-Line Responsibility |
| :--- | :--- |
| `src/proxy.ts` | Next.js 16 `proxy()` har request par Supabase session cookies refresh karta hai aur unauthenticated `/buyer/*` requests ko `/login?next=...` par redirect karta hai. |
| `src/lib/auth.ts` | Server-side `getCurrentUser()`, `requireBuyer()`, aur `syncBuyerUserFromAuth()` — `await connection()` ke baad Supabase user verify karke Prisma `User` + `BuyerProfile` load karta hai. |
| `src/lib/prisma.ts` | Global `PrismaClient` singleton taaki Next.js dev HMR mein naye DB pools baar-baar na banein. |
| `src/lib/supabase/server.ts` | `createServerClient` using `await cookies()` for Server Components, Server Actions, aur Route Handlers. |
| `src/lib/supabase/client.ts` | `createBrowserClient` for Client Components (Google OAuth login/signup trigger). |
| `src/lib/supabase/env.ts` | Shared env helper (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / legacy `ANON_KEY`, `NEXT_PUBLIC_SITE_URL`). |
| `src/app/actions/auth.ts` | Server Actions: `signInAction`, `signUpAction`, `requestPasswordResetAction`, aur `signOutAction`. |
| `src/app/auth/callback/route.ts` | OAuth aur email-verification `code` ko session cookie mein exchange karta hai aur fallback `syncBuyerUserFromAuth()` chalata hai. |
| `/login` (`src/app/login/page.tsx`) | Email/password login, Google OAuth, aur forgot-password UI (`<Suspense>` ke andar `LoginForm`). |
| `/signup` (`src/app/signup/page.tsx`) | B2B registration UI — Full Name, Phone, Company Name, Business Type, Email, Password (`<Suspense>` ke andar `SignupForm`). |
| `/buyer` (`src/app/buyer/page.tsx`) | Protected Buyer Workspace overview shell (`await connection()` + `requireBuyer()` inside `<Suspense>`). |
| `/buyer/rfqs` (`src/app/buyer/rfqs/page.tsx`) | Protected My RFQs & Globalbaba Quote Options starter page (`await connection()` + `requireBuyer()`). |
| `/buyer/profile` (`src/app/buyer/profile/page.tsx`) | Protected Company & Buyer Profile view (`await connection()` + `requireBuyer()`). |

> **Note (`await connection()` + `<Suspense>` with `cacheComponents: true`)**:
> Next.js 16.5.1 mein `cacheComponents: true` aur `partialPrefetching: true` enabled hain. Agar koi component prerender ke waqt bina request boundary ke session/DB check, `redirect()`, ya render-time `Date.now()` / `new Date()` chala de, toh blocking-prerender error aa sakta hai. `<Suspense>` ke andar `await connection()` lagane se static fallback shell turant prerender ho jata hai aur `getCurrentUser()` / `requireBuyer()` sirf real incoming request par run hota hai.

---

## 4. Buyer Ko Kya Dikhana Hai vs Kya Chhupana Hai (Managed-Sourcing Plan)

| Buyer-Visible (Dikhana Hai) | Server / Admin-Only (Chhupana Hai) |
| :--- | :--- |
| **Globalbaba Sourcing Desk** label (`deskLabel`) aur Managed QC assurance | Third-party supplier names, company names, ya contact details |
| **Globalbaba Quote Options** (`optionLabel`, e.g., `"Globalbaba Quote Option A"`) | `RfqQuote.internalVendorCode` (strictly server/ops-only) |
| Quote pricing & commercial terms (`unitPrice`, `currency`, `moq`, `leadTimeDays`, `validUntil`, `notes`) | Direct buyer-to-supplier chat ya raw supplier IDs |
| Buyer ke apne RFQs, Sourcing Desk threads, Orders, Cart, Saved items, aur Delivery Addresses | Dusre buyers ka koi bhi RFQ, order, profile, ya internal ops notes |

### `[PLANNED - Phase B]` Buyer Workspace Checklist
- **`/buyer` (`[PLANNED - Phase B]`)**:
  - Real DB-backed KPI cards (`Active RFQs`, `New Quote Options`, `Unread Sourcing Desk Messages`, `Active Orders`).
  - Quick **"Post Buying Requirement (RFQ)"** widget (5 categories mein se select karke fast RFQ submit).
  - Recent Quote Options aur Sourcing Desk activity feed.
- **`/buyer/rfqs` (`[PLANNED - Phase B]`)**:
  - Filterable RFQ list (`OPEN`, `QUOTED`, `AWARDED`, `CLOSED`) + Naya RFQ create form + Prisma Server Actions.
  - Side-by-side **Globalbaba Quote Options** comparison (`optionLabel`, `unitPrice`, `moq`, `leadTimeDays` — bina `internalVendorCode` select kiye) aur Quote Accept -> Order flow.
- **`/buyer/profile` (`[PLANNED - Phase B]`)**:
  - Editable `BuyerProfile` form (`companyName`, `businessType`, `gstNumber`, `taxId`, `interestedCategories`, `annualPurchaseRange`).
  - `DeliveryAddress` CRUD (add/edit/delete warehouse & billing addresses + set default) aur language/currency sync.

---

## 5. Quick Debug Cheatsheet

| Error / Issue | 1-Line Fix |
| :--- | :--- |
| **`P1012` (Environment variable not found: `DATABASE_URL` / `DIRECT_URL`)** | Prisma CLI root `.env` padhta hai — check karo ki root `.env` file mein `DATABASE_URL` aur `DIRECT_URL` quoted values ke saath present hain. |
| **`P1000` (Authentication failed against database server)** | `DATABASE_URL` aur `DIRECT_URL` mein Supabase DB password verify karo; agar password mein `@`, `#`, `%` jaise special characters hain toh URL-encode karke daalo. |
| **`EPERM` on Windows during `npx prisma generate`** | Running `next dev` / IDE lock ko band karo ya terminal restart karke `npx prisma generate` dobara chalao taaki `query_engine-windows.dll.node` replace ho sake. |
| **Next.js `blocking-prerender` / uncached dynamic access error** | Session/DB read ya `Date.now()` / `new Date()` ko `<Suspense>` boundary ke andar rakho aur Server Component/helper ke start mein `await connection()` (ya Client `use(io())`) call karo. |
| **Signup ke baad `public.users` row missing hai** | Check karo ki Supabase SQL Editor mein `prisma/supabase_auth_trigger.sql` run hua hai, aur `src/lib/auth.ts` ka `syncBuyerUserFromAuth()` fallback valid `DATABASE_URL` ke saath chal raha hai. |
