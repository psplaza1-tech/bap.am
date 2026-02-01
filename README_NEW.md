# StudentBiz - Professional Next.js Application

![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)

## 📋 Overview

**StudentBiz** - это профессиональная платформа для управления студенческими инициативами, новостями, галереей и заявками. Приложение включает мощную админ-панель с аутентификацией, аудитом и многоязычной поддержкой (EN/HY).

## 🚀 Features

- ✅ **Multilingual Support** - Полная поддержка английского и армянского языков
- ✅ **Admin Dashboard** - Интуитивная админ-панель с защитой
- ✅ **News Management** - Создание и управление новостями с изображениями
- ✅ **Events System** - Управление событиями и дедлайнами
- ✅ **Gallery** - Загрузка и управление фото/видео
- ✅ **Applications** - Система приёма заявок от пользователей
- ✅ **Audit Logging** - Полное логирование всех действий в админке
- ✅ **Security** - JWT-based authentication, CSRF protection, rate limiting ready
- ✅ **File Upload** - Локальная загрузка + AWS S3/MinIO/DigitalOcean support
- ✅ **Responsive Design** - Полностью адаптивный дизайн на Tailwind CSS
- ✅ **Type Safe** - Полная типизация на TypeScript с Zod валидацией

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Database** | MySQL (Prisma ORM) |
| **Styling** | Tailwind CSS 3 |
| **Forms** | React Hook Form + Zod |
| **Auth** | JWT (jose library) |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **File Upload** | AWS S3 / MinIO / Local FS |

## 📦 Installation

### 1️⃣ Prerequisites
- Node.js 18+
- MySQL 8.0+ или MariaDB
- npm/yarn/pnpm

### 2️⃣ Setup

```bash
# Clone repository
git clone <repository-url>
cd studentbiz

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local
```

### 3️⃣ Environment Configuration

Отредактируй `.env.local`:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/studentbiz"

# Security
AUTH_SECRET="your-secure-random-string-min-32-chars"
ADMIN_ACCESS_KEY="your-secure-admin-key"

# Optional: S3/Cloud Storage
S3_REGION="eu-central-1"
S3_ENDPOINT="https://s3.amazonaws.com"
S3_ACCESS_KEY_ID="your-key"
S3_SECRET_ACCESS_KEY="your-secret"
S3_BUCKET_NAME="your-bucket"
S3_PUBLIC_URL="https://your-bucket.s3.amazonaws.com"
```

> 💡 Генерируй AUTH_SECRET: `openssl rand -base64 32`

### 4️⃣ Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE studentbiz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run migrations
npx prisma migrate deploy

# (Optional) Seed database
npx prisma db seed

# Open Prisma Studio
npx prisma studio
```

### 5️⃣ Run Development Server

```bash
npm run dev
```

Откроется на [http://localhost:3000](http://localhost:3000)

## 🔐 Admin Panel Access

### First Time Setup

1. Перейди на `/admin?key=YOUR_ADMIN_ACCESS_KEY`
2. Система установит куку доступа
3. Перенаправит на `/admin/login`
4. Используй учетные данные администратора

### Admin Credentials

Создай первого администратора:

```bash
npx ts-node create-admin.ts
```

Или через Prisma Studio:

```bash
npx prisma studio
# Добавь запись в таблицу "admins"
# username: admin
# password_hash: bcrypt(password)
```

## 📁 Project Structure

```
studentbiz/
├── app/
│   ├── admin/              # 🔐 Admin Panel
│   │   ├── login/          # Login Page
│   │   ├── news/           # News Management
│   │   ├── events/         # Events Management
│   │   ├── gallery/        # Gallery Management
│   │   ├── applications/   # Applications Review
│   │   ├── settings/       # Settings
│   │   └── actions.ts      # Server Actions
│   ├── api/                # API Routes
│   │   └── upload/         # File Upload API
│   ├── [lang]/             # 🌐 Multilingual Routes
│   │   └── (website)/      # Public Pages
│   └── globals.css         # Global Styles
├── components/
│   ├── admin/              # Admin Components
│   ├── home/               # Home Page Components
│   └── Navbar.tsx          # Navigation
├── lib/
│   ├── db.ts              # Prisma Client
│   ├── session.ts         # JWT Sessions
│   ├── logger.ts          # Audit Logging
│   ├── s3.ts              # S3 Upload
│   ├── validations.ts     # Zod Schemas
│   └── types.ts           # TypeScript Types
├── prisma/
│   ├── schema.prisma      # Database Schema
│   └── migrations/        # Migration History
├── public/
│   └── uploads/           # 📁 Local File Storage
├── dictionaries/
│   ├── en.json           # English Translations
│   └── hy.json           # Armenian Translations
└── .env.example          # Environment Template
```

## 🔄 Database Schema

### Models

| Model | Purpose |
|-------|---------|
| `Admin` | User accounts for admin panel |
| `News` | Multilingual news articles |
| `Event` | Events/meetings/deadlines |
| `Gallery` | Photo/video collections |
| `Application` | User applications/requests |
| `HomeSettings` | Homepage customization |
| `SiteConfig` | Global site configuration |
| `AuditLog` | Action logging for security |

## 🔐 Security Features

### ✅ Implemented
- **JWT Authentication** - Secure session management with JOSE library
- **Password Hashing** - bcryptjs with salt rounds
- **Admin Gatekeeper** - Secret key for first-time admin access
- **Middleware Protection** - All routes validated in middleware
- **Audit Logging** - Complete tracking of admin actions
- **Input Validation** - Zod schema validation on all forms
- **CORS Ready** - Configuration for cross-origin requests
- **Secure Cookies** - httpOnly, secure, sameSite attributes

### 🚧 Recommended Additions
- Rate limiting (for login attempts)
- Two-factor authentication
- Session timeout notifications
- IP whitelist for admin
- CSRF tokens (for state-changing requests)

## 📝 API Endpoints

### Public Routes
- `GET /[lang]` - Homepage
- `GET /[lang]/news` - News list
- `GET /[lang]/news/[id]` - News detail
- `GET /[lang]/gallery` - Gallery
- `GET /[lang]/apply` - Application form
- `POST /api/upload` - File upload

### Admin Routes (Protected)
- `GET /admin` - Dashboard
- `GET/POST /admin/news` - News management
- `GET/POST /admin/events` - Events management
- `GET/POST /admin/gallery` - Gallery management
- `GET /admin/applications` - Review applications
- `GET/POST /admin/settings` - Site settings
- `GET /admin/logs` - Audit logs

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Push to GitHub
git push origin main

# Connect to Vercel
# Автоматически будет развернуто при push
```

### Self-Hosted (Docker)

```dockerfile
# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

```bash
docker build -t studentbiz .
docker run -p 3000:3000 --env-file .env studentbiz
```

## 📊 Performance Optimization

- ✅ Image optimization (Next.js Image component)
- ✅ Code splitting with dynamic imports
- ✅ Server-side rendering where beneficial
- ✅ Database query optimization with Prisma
- ✅ CSS minification with Tailwind
- ✅ Gzip compression ready

## 🧪 Testing

```bash
# Run tests (when configured)
npm run test

# Lint code
npm run lint

# Type check
npx tsc --noEmit
```

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1;"

# Reset migrations
npx prisma migrate reset
```

### Admin Panel Not Accessible
```bash
# Ensure ADMIN_ACCESS_KEY is set
echo $ADMIN_ACCESS_KEY

# Check gatekeeper cookie in browser DevTools
```

### File Upload Issues
```bash
# Check permissions
chmod 755 public/uploads

# Verify S3 credentials if using cloud storage
aws s3 ls --profile your-profile
```

## 📚 Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

## 📄 License

MIT License - See LICENSE file for details

## 👨‍💻 Author

Developed with ❤️ for StudentBiz Community

---

**Last Updated:** January 28, 2026  
**Version:** 1.0.0
