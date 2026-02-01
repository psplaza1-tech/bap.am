# 🚀 Setup & Installation Guide

## 📋 Prerequisites

Убедись что установлены:

- **Node.js 18+** — [Download](https://nodejs.org/)
- **MySQL 8.0+** или **MariaDB 10.6+** — [Download](https://www.mysql.com/)
- **Git** — [Download](https://git-scm.com/)
- **npm** или **yarn** (идет с Node.js)

### Проверка версий

```powershell
# PowerShell (Windows)
node --version      # v18.x.x или выше
npm --version       # 9.x.x или выше
mysql --version     # mysql  Ver 8.0.x или выше
```

---

## 1️⃣ Clone & Install

```bash
# Клонировать репозиторий
git clone https://github.com/your-org/studentbiz.git
cd studentbiz

# Установить зависимости
npm install

# Или если используешь yarn
yarn install
```

### Ожидаемый результат:

```
npm notice it worked if it ends with ok
added 500+ packages in 45s
```

---

## 2️⃣ Database Setup

### Шаг 1: Создать БД

```bash
# Откроить MySQL
mysql -u root -p

# Или если пароля нет
mysql -u root
```

```sql
-- Создать базу данных
CREATE DATABASE studentbiz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Создать пользователя БД (SECURITY)
CREATE USER 'studentbiz_user'@'localhost' IDENTIFIED BY 'strong_password_here';

-- Выдать права
GRANT ALL PRIVILEGES ON studentbiz.* TO 'studentbiz_user'@'localhost';

-- Применить изменения
FLUSH PRIVILEGES;

-- Выход
EXIT;
```

### Шаг 2: Настроить .env.local

```bash
# Скопировать template
cp .env.example .env.local
```

Отредактируй `.env.local`:

```env
# 🔴 ВАЖНО: Замени значения на свои!

# Database
DATABASE_URL="mysql://studentbiz_user:strong_password_here@localhost:3306/studentbiz"

# Security (Генерируй: openssl rand -base64 32)
AUTH_SECRET="your-super-secret-string-min-32-chars-very-important"
ADMIN_ACCESS_KEY="your-secret-admin-key-change-this"

# Environment
NODE_ENV="development"

# Optional: S3 Storage (если нужно облако)
# S3_REGION="eu-central-1"
# S3_ENDPOINT="https://s3.amazonaws.com"
# S3_ACCESS_KEY_ID="your-key"
# S3_SECRET_ACCESS_KEY="your-secret"
# S3_BUCKET_NAME="your-bucket"
# S3_PUBLIC_URL="https://your-bucket.s3.amazonaws.com"
```

### Шаг 3: Запустить миграции

```bash
# Применить все миграции БД
npx prisma migrate deploy

# Или если это первая установка, используй reset
npx prisma migrate reset
# ⚠️ Это удалит все данные!
```

### Шаг 4: Проверить БД

```bash
# Открыть Prisma Studio (админка для БД)
npx prisma studio

# Откроется на http://localhost:5555
# Проверь что таблицы созданы:
# - admins
# - news
# - events
# - gallery
# - applications
# - home_settings
# - site_config
# - audit_logs
```

---

## 3️⃣ Create Admin User

### Вариант 1: Через скрипт (РЕКОМЕНДУЕТСЯ)

```bash
# Запустить скрипт
npx ts-node create-admin.ts

# Следуй инструкциям:
# Enter admin username: admin
# Enter admin password: YourSecurePassword123!
# ✅ Admin created successfully!
```

### Вариант 2: Через Prisma Studio

```bash
# Открыть Prisma Studio
npx prisma studio

# 1. Перейти на таблицу "admins"
# 2. Нажать "Add record"
# 3. Заполнить:
#    - username: admin
#    - password_hash: bcrypt(YourPassword)
#       Используй bcrypt online generator:
#       https://bcrypt-generator.com/
```

### Вариант 3: Через MySQL

```sql
-- Генерируй bcrypt hash на https://bcrypt-generator.com/
-- Например, пароль "admin123" = $2a$10$...

INSERT INTO admins (username, password_hash) VALUES (
  'admin',
  '$2a$10$G9p502p4sHnF1.L3/fOYWucARq7Sde1SV0BL8D0nWXiZN/K1qR1I.'
);
```

---

## 4️⃣ Development Server

### Запуск

```bash
npm run dev
```

### Ожидаемый вывод:

```
▲ Next.js 16.0.5
- Local:        http://localhost:3000
- Environments: .env.local

✓ Ready in 2.5s
```

### Откроить в браузере:

- **Сайт:** http://localhost:3000
- **Admin:** http://localhost:3000/admin?key=YOUR_ADMIN_ACCESS_KEY
- **Prisma Studio:** http://localhost:5555

---

## 5️⃣ First Time Admin Access

### Шаг 1: Unlock Admin Panel

1. Перейти на: `http://localhost:3000/admin?key=YOUR_ADMIN_ACCESS_KEY`
   - Замени `YOUR_ADMIN_ACCESS_KEY` на значение из `.env.local`

2. Если ключ верный → система установит куку доступа

3. Редирект на `/admin/login`

### Шаг 2: Login

1. Username: `admin` (или другое)
2. Password: пароль который задал при создании
3. Нажать "Sign In"

### Шаг 3: Dashboard

Если всё верно → увидишь админ дашборд с:
- Статистикой
- Последними заявками
- Управлением контентом

---

## 6️⃣ Project Structure Tour

```
studentbiz/
├── app/
│   ├── admin/                 # 🔐 АДМИНКА
│   │   ├── login/page.tsx     # Страница входа
│   │   ├── page.tsx           # Дашборд
│   │   ├── news/              # Управление новостями
│   │   ├── events/            # Управление событиями
│   │   ├── gallery/           # Управление галереей
│   │   ├── applications/      # Просмотр заявок
│   │   ├── settings/          # Настройки
│   │   ├── logs/              # Аудит логи
│   │   └── actions.ts         # Server Actions
│   ├── [lang]/                # 🌐 ПУБЛИЧНАЯ ЧАСТЬ
│   │   ├── (website)/page.tsx # Главная
│   │   ├── news/              # Новости
│   │   ├── gallery/           # Галерея
│   │   └── apply/             # Форма заявки
│   ├── api/
│   │   └── upload/route.ts    # API загрузки файлов
│   └── layout.tsx             # Root layout
├── lib/
│   ├── db.ts                  # Prisma Client
│   ├── session.ts             # JWT Sessions 🔐
│   ├── logger.ts              # Audit Logging
│   ├── validations.ts         # Zod Schemas
│   └── types.ts               # TypeScript Types
├── prisma/
│   └── schema.prisma          # Database Schema
├── components/
│   ├── admin/                 # Admin Components
│   └── home/                  # Home Components
├── public/uploads/            # 📁 Uploaded Files
├── .env.example               # Template
├── .env.local                 # ⚠️ GITIGNORE!
└── package.json
```

---

## 7️⃣ Environment Variables Explained

```env
# 🔴 DATABASE CONFIGURATION
DATABASE_URL="mysql://username:password@host:port/database"
# Format: mysql://[user]:[password]@[host]:[port]/[database]
# Example: mysql://root:password@localhost:3306/studentbiz

# 🔐 SECURITY (Generated)
AUTH_SECRET="random-string-min-32-chars"
# Generate: openssl rand -base64 32

# 🔑 ADMIN ACCESS
ADMIN_ACCESS_KEY="secret-key-to-unlock-admin"
# Use: http://localhost:3000/admin?key=YOUR_KEY

# 🌍 ENVIRONMENT
NODE_ENV="development"
# Values: development | production | test

# ☁️ S3/CLOUD STORAGE (Optional)
S3_REGION="eu-central-1"
S3_ENDPOINT="https://s3.amazonaws.com"
S3_ACCESS_KEY_ID="your-key"
S3_SECRET_ACCESS_KEY="your-secret"
S3_BUCKET_NAME="your-bucket"
S3_PUBLIC_URL="https://bucket.s3.amazonaws.com"
```

---

## 8️⃣ Common Issues & Fixes

### ❌ "Cannot find module '@/lib/db'"

```bash
# Fix: Перезагрузить IDE
# Затем:
npm install
npm run dev
```

### ❌ "Connection refused" (MySQL)

```bash
# Проверить что MySQL запущен:
mysql -u root -p
# Если не работает → скачать/переустановить MySQL
```

### ❌ "Invalid DATABASE_URL"

```bash
# Проверить формат:
# ✅ mysql://user:pass@localhost:3306/dbname
# ❌ mysql://user:pass@localhost:3306/dbname/ (trailing slash)
# ❌ DATABASE_URL=(неправильный формат)
```

### ❌ "Auth/JWT Error"

```bash
# Проверить:
# 1. AUTH_SECRET установлен
# 2. AUTH_SECRET минимум 32 символа
# 3. Перезагрузить dev server: Ctrl+C → npm run dev
```

### ❌ "Cannot POST /admin/..." (403)

```bash
# Проверить:
# 1. Авторизован ли? (есть ли cookie admin_session)
# 2. Открыть DevTools → Application → Cookies
# 3. Переавторизоваться
```

---

## 9️⃣ Build & Deploy

### Production Build

```bash
# Создать оптимизированную сборку
npm run build

# Запустить production сервер
npm start

# Откроится на: http://localhost:3000
```

### Deploy на Vercel

```bash
# 1. Залить на GitHub
git add .
git commit -m "Initial commit"
git push origin main

# 2. Перейти на https://vercel.com
# 3. Connect repository
# 4. Добавить Environment Variables:
#    - DATABASE_URL
#    - AUTH_SECRET
#    - ADMIN_ACCESS_KEY

# 5. Deploy! (автоматически)
```

### Deploy на Custom Server

```bash
# 1. SSH на сервер
ssh user@your-server.com

# 2. Clone repo
git clone <repo-url>
cd studentbiz

# 3. Install dependencies
npm install --production

# 4. Build
npm run build

# 5. Setup environment
cp .env.example .env.local
# Отредактировать .env.local

# 6. Run migrations
npx prisma migrate deploy

# 7. Start
npm start

# 8. PM2 (для restart на crash)
npm install -g pm2
pm2 start "npm start" --name studentbiz
```

---

## 🔟 Useful Commands

```bash
# Development
npm run dev              # Запустить dev server
npm run lint             # Lint code
npm run build            # Build for production
npm start                # Run production build

# Database
npx prisma studio       # Open Prisma Studio (GUI)
npx prisma migrate dev  # Create & run migration
npx prisma migrate reset # Reset database (⚠️ deletes data)
npx prisma generate     # Generate Prisma Client

# Admin
npx ts-node create-admin.ts  # Create admin user

# Utilities
npm audit                # Check vulnerabilities
npm outdated             # Check outdated packages
npm update               # Update packages
```

---

## ✅ Verification Checklist

После установки проверь:

- [ ] `npm run dev` запускается без ошибок
- [ ] http://localhost:3000 открывается
- [ ] `/admin?key=...` редирект на login
- [ ] Можешь залогиниться
- [ ] Видишь админ дашборд
- [ ] Prisma Studio работает (`npx prisma studio`)
- [ ] Нет красных ошибок в консоли VS Code
- [ ] `.env.local` не закоммичен в Git

---

## 🆘 Need Help?

1. **Проверь документацию:**
   - README_NEW.md - Общая информация
   - SECURITY.md - Безопасность

2. **Посмотри логи:**
   ```bash
   npm run dev 2>&1 | tail -50  # Last 50 lines
   ```

3. **Проверь Database:**
   ```bash
   npx prisma studio
   ```

4. **Clear cache:**
   ```bash
   rm -rf .next node_modules
   npm install
   npm run dev
   ```

---

**Last Updated:** January 28, 2026
**Version:** 1.0.0
