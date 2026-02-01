# 🏗️ Application Architecture

## 📐 System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER BROWSER                              │
│                                                              │
│  Public Site (EN/HY) │ Admin Panel (Protected)              │
└─────────────────────────────────────────────────────────────┘
                          ↑↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                   MIDDLEWARE LAYER                           │
│                                                              │
│  1. Route Protection (Admin Gatekeeper)                     │
│  2. JWT Session Validation                                   │
│  3. Localization (EN/HY routing)                            │
│  4. Security Headers                                        │
└─────────────────────────────────────────────────────────────┘
                          ↑↓
┌─────────────────────────────────────────────────────────────┐
│                  NEXT.JS APP ROUTER                          │
│                                                              │
│  Server Components │ Client Components │ Server Actions    │
│  (SSR/SSG)        │ (Interactivity)    │ (Mutations)      │
└─────────────────────────────────────────────────────────────┘
                          ↑↓
┌─────────────────────────────────────────────────────────────┐
│              APPLICATION LAYER (lib/)                        │
│                                                              │
│  Session   │  Logger   │  Validations │  Types             │
│  (JWT)     │  (Audit)  │  (Zod)       │  (TS)              │
└─────────────────────────────────────────────────────────────┘
                          ↑↓
┌─────────────────────────────────────────────────────────────┐
│                  DATABASE LAYER                              │
│                                                              │
│  Prisma ORM ↔ MySQL Database                               │
│                                                              │
│  [Admin] [News] [Events] [Gallery]                         │
│  [Applications] [Logs] [Settings]                          │
└─────────────────────────────────────────────────────────────┘
                          ↑↓
┌─────────────────────────────────────────────────────────────┐
│                   FILE STORAGE                               │
│                                                              │
│  Local FS: public/uploads/  │  Cloud: AWS S3/MinIO        │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### Public Page Load

```
User Request (http://localhost:3000/en)
    ↓
[middleware.ts] - Check locale
    ↓
[app/[lang]/(website)/page.tsx] - Server Component
    ↓
[lib/db.ts] - Query Database
    ↓
[prisma/schema.prisma] - Data Model
    ↓
MySQL Database
    ↓
← Return data to Server Component
    ↓
← Render HTML + Send to Browser
    ↓
User sees page
```

### Admin Login Flow

```
User Request (POST /admin/login)
    ↓
[middleware.ts] - Check admin_gatekeeper cookie
    ↓
[app/admin/login/page.tsx] - Login Form (Client)
    ↓
User submits form
    ↓
[app/admin/actions.ts] → loginAction()
    ↓
[lib/db.ts] - Find admin by username
    ↓
[lib/session.ts] → encrypt() - Create JWT
    ↓
← Set admin_session cookie
    ↓
← Redirect to /admin
    ↓
[middleware.ts] - Validate JWT
    ↓
[app/admin/page.tsx] - Dashboard loaded
    ↓
User sees admin panel
```

### Create News Flow

```
Admin clicks "Create News"
    ↓
[app/admin/news/page.tsx] - Form (Client Component)
    ↓
User fills form + uploads images
    ↓
Form submission (useActionState)
    ↓
[app/admin/actions.ts] → createNews()
    ↓
[lib/validations.ts] - Zod validation
    ↓
If invalid → return errors to form
    ↓
If valid → upload files
    ↓
[app/admin/actions.ts] → uploadLocal()
    ↓
Save to public/uploads/news/
    ↓
[lib/db.ts] - Save to database
    ↓
[lib/logger.ts] - Log action
    ↓
← Revalidate cache (revalidatePath)
    ↓
← Success message
    ↓
Admin sees confirmation
```

## 📦 Directory Structure & Responsibilities

```
app/
├── admin/                          # 🔐 Protected Admin Area
│   ├── login/page.tsx             # Login (PUBLIC in /admin)
│   ├── page.tsx                   # Dashboard
│   ├── actions.ts                 # All server actions
│   ├── news/
│   │   ├── page.tsx              # News list + manage
│   │   └── form.tsx              # Reusable form component
│   ├── events/page.tsx           # Events management
│   ├── gallery/page.tsx          # Gallery management
│   ├── applications/page.tsx     # View applications
│   ├── users/page.tsx            # Admin management
│   ├── settings/
│   │   ├── page.tsx              # Settings main
│   │   ├── form.tsx              # Settings form
│   │   └── advanced/page.tsx     # Advanced settings
│   └── layout.tsx                # Admin layout

├── [lang]/                         # 🌐 Multilingual routes
│   ├── (website)/
│   │   ├── page.tsx              # Homepage
│   │   ├── news/
│   │   │   ├── page.tsx          # News list
│   │   │   └── [id]/page.tsx     # News detail
│   │   ├── gallery/page.tsx      # Gallery
│   │   ├── apply/page.tsx        # Application form
│   │   └── layout.tsx            # Website layout
│   └── layout.tsx                # Language layout

├── api/
│   ├── upload/route.ts           # File upload endpoint
│   └── [other]/route.ts          # Other API routes

├── globals.css                   # Global styles
├── layout.tsx                    # Root layout
└── actions.ts                    # Root server actions

components/
├── admin/
│   ├── ApplicationTable.tsx      # Reusable app table
│   ├── NewsClient.tsx            # News CRUD component
│   ├── EventsClient.tsx          # Events CRUD
│   ├── GalleryAdminClient.tsx   # Gallery CRUD
│   └── [other]/                 # Admin components

├── home/
│   ├── HeroSection.tsx          # Hero banner
│   ├── NewsSection.tsx          # News preview
│   ├── GallerySection.tsx       # Gallery preview
│   ├── EventsSection.tsx        # Events preview
│   ├── StatsSection.tsx         # Statistics
│   └── types.ts                 # Home types

├── ApplyClient.tsx              # Application form
├── GalleryClient.tsx            # Gallery viewer
├── HomeClient.tsx               # Home page logic
├── Navbar.tsx                   # Navigation bar
└── dictionary.ts                # Client-side i18n

lib/
├── db.ts                        # 🔗 Prisma Client
├── session.ts                   # 🔐 JWT Auth
├── logger.ts                    # 📊 Audit Logs
├── s3.ts                        # ☁️ S3 Upload
├── validations.ts               # ✅ Zod Schemas
├── types.ts                     # 📝 TS Types
├── dictionary.ts                # 🌐 i18n Helper
└── admin-dictionary.ts          # Admin translations

prisma/
├── schema.prisma                # 📋 Database Models
└── migrations/
    ├── 20251202164614_initial/
    └── [other]/

dictionaries/                    # 🌐 Translations
├── en.json                      # English
└── hy.json                      # Armenian

public/
└── uploads/
    ├── news/                    # 📰 News images
    ├── gallery/                 # 🖼️ Gallery media
    └── slider/                  # 🎠 Homepage slider

.env.example                     # Environment template
.env.local                       # ⚠️ GITIGNORE
middleware.ts                    # 🛡️ Route protection
i18n-config.ts                  # 🌐 i18n config
```

## 🔐 Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────┐
│           REQUEST COMES IN                          │
└─────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────┐
│    middleware.ts - FIRST GATE                       │
│                                                     │
│  if (pathname.startsWith('/admin')) {              │
│    1. Check 'admin_gatekeeper' cookie             │
│       - NO? → 404 (hide admin)                    │
│       - YES? → continue                           │
│                                                    │
│    2. Check 'admin_session' JWT token            │
│       - Invalid? → /admin/login                  │
│       - Valid? → continue                        │
│  }                                                 │
└─────────────────────────────────────────────────────┘
                    ↓
         ✅ Request Authorized
                    ↓
┌─────────────────────────────────────────────────────┐
│    ROUTE HANDLER (Server Component/Action)          │
│                                                     │
│  const session = await getSession()               │
│  if (!session) throw new Error('Unauthorized')    │
│                                                    │
│  // Use session.userId to:                        │
│  // - Log actions                                 │
│  // - Check permissions                           │
│  // - Load user-specific data                     │
└─────────────────────────────────────────────────────┘
```

## 📊 Database Schema Relationships

```
┌──────────────┐
│    Admin     │         Creates/Edits      ┌──────────────┐
│  (login)     │◄──────────────────────────►│  AuditLog    │
│  - id        │                            │  (security)  │
│  - username  │                            │  - admin_id  │
│  - password  │                            │  - action    │
└──────────────┘                            │  - timestamp │
       │                                    └──────────────┘
       │
       ├──────────────────────┬──────────────────────┬─────────────────┐
       ↓                      ↓                      ↓                 ↓
   ┌────────┐           ┌───────────┐          ┌──────────┐      ┌──────────┐
   │ News   │           │  Events   │          │ Gallery  │      │ Applic.  │
   │ - id   │           │ - id      │          │ - id     │      │ - id     │
   │ - title│           │ - title   │          │ - type   │      │ - name   │
   │ - lang │           │ - date    │          │ - media  │      │ - status │
   └────────┘           └───────────┘          └──────────┘      └──────────┘
       │                      │                      │                 │
       │                      │                      │                 │
       └──────────────────────┴──────────────────────┴─────────────────┘
                              ↓
                    ┌──────────────────┐
                    │  HomeSettings    │
                    │  SiteConfig      │
                    │  (global config) │
                    └──────────────────┘
```

## 🔄 Server Actions Pattern

All mutations follow this pattern:

```typescript
// app/admin/actions.ts
'use server'  // Mark as server-only

import { prisma } from '@/lib/db'
import { recordAction } from '@/lib/logger'
import { getSession } from '@/lib/session'
import { newsSchema } from '@/lib/validations'

export async function createNews(formData: FormData) {
  try {
    // 1. Check auth
    const session = await getSession()
    if (!session) throw new Error('Unauthorized')

    // 2. Validate input
    const rawData = Object.fromEntries(formData.entries())
    const validated = newsSchema.safeParse(rawData)
    if (!validated.success) {
      return { success: false, errors: validated.error.flatten().fieldErrors }
    }

    // 3. Upload files
    const file = formData.get('image') as File
    const url = await uploadLocal(file, 'news')

    // 4. Save to DB
    const news = await prisma.news.create({
      data: {
        ...validated.data,
        image_url: url
      }
    })

    // 5. Log action
    await recordAction('CREATE', 'News', `Created: ${news.title_en}`, news.id)

    // 6. Revalidate cache
    revalidatePath('/')
    revalidatePath('/admin/news')

    // 7. Return success
    return { success: true, data: news }

  } catch (error) {
    // Error handling & logging
    await recordAction('ERROR', 'News', String(error))
    return { success: false, error: String(error) }
  }
}
```

## 📱 Component Patterns

### Server Component (Async)

```typescript
// app/admin/news/page.tsx
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/session'

export default async function NewsPage() {
  // Run on server only
  const session = await getSession()
  if (!session) redirect('/admin/login')

  const news = await prisma.news.findMany()

  return (
    <div>
      {news.map(n => (
        <NewsCard key={n.id} news={n} />
      ))}
    </div>
  )
}
```

### Client Component

```typescript
// components/admin/NewsClient.tsx
'use client'

import { useActionState } from 'react'
import { createNews } from '@/app/admin/actions'

export function NewsClient() {
  const [state, action, isPending] = useActionState(createNews, null)

  return (
    <form action={action}>
      <input name="title_en" required />
      <button disabled={isPending}>
        {isPending ? 'Creating...' : 'Create'}
      </button>
      {state?.error && <p className="error">{state.error}</p>}
    </form>
  )
}
```

## 🌐 Internationalization (i18n) Flow

```
URL: http://localhost:3000/en/news
     http://localhost:3000/hy/news

     ↓

[middleware.ts] - Extract locale from URL
     ↓

[i18n-config.ts] - Get locale config
     ↓

[lib/dictionary.ts] - Load translations
     ↓

[dictionaries/en.json] - English terms
[dictionaries/hy.json] - Armenian terms
     ↓

[components/Navbar.tsx] - Use in components:
     {t.nav.home}  // Returns translated text
     ↓

Render page in user's language
```

## 🚀 Performance Optimizations

```
┌─────────────────────────────────────────────────────┐
│              OPTIMIZATION LAYERS                    │
├─────────────────────────────────────────────────────┤
│ 1. Static Generation (SSG)                         │
│    - Homepage generates at build time              │
│    - Revalidate every 3600s                        │
│                                                    │
│ 2. Server-Side Rendering (SSR)                     │
│    - Dynamic pages render on demand                │
│    - Cache with ISR (Incremental Static Reg.)     │
│                                                    │
│ 3. Client-Side Caching                             │
│    - React Query (if added)                        │
│    - Browser cache headers                        │
│                                                    │
│ 4. Database Optimization                          │
│    - Prisma query batching                        │
│    - Database indexes on frequently queried cols  │
│                                                    │
│ 5. Image Optimization                              │
│    - Next.js Image component                      │
│    - Automatic format conversion                   │
│                                                    │
│ 6. Code Splitting                                  │
│    - Dynamic imports for routes                    │
│    - Lazy loading heavy components                │
│                                                    │
│ 7. Compression                                     │
│    - Gzip on server                               │
│    - CSS minification with Tailwind               │
└─────────────────────────────────────────────────────┘
```

## 📊 Error Handling Strategy

```
┌─────────────────────────────────────────────────────┐
│              ERROR FLOW                             │
├─────────────────────────────────────────────────────┤
│ Try/Catch Block                                    │
│     ↓                                              │
│ Check Error Type:                                  │
│   - Validation Error? → Return to form w/ errors  │
│   - Auth Error? → Redirect to login                │
│   - DB Error? → Log & show generic message        │
│   - Other? → Log & 500 error page                 │
│     ↓                                              │
│ Log to Audit Trail (recordAction)                 │
│     ↓                                              │
│ User sees friendly error message                   │
└─────────────────────────────────────────────────────┘
```

## 🔗 Type Safety Flow

```
User Input (FormData)
     ↓
[lib/validations.ts] - Zod Schema
     ↓
TypeScript compiles:
  - validateFields.data ← fully typed
  - Can't access undefined properties
  - Type hints in IDE
     ↓
Database Insert:
  - Type-safe with Prisma
  - Can't pass wrong types
     ↓
API Response:
  - Return types are explicit
  - Frontend knows structure
```

---

**Last Updated:** January 28, 2026
**Architecture Version:** 1.0
