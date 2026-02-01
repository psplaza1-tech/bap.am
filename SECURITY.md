# 🔐 Security Best Practices & Setup Guide

## 🛡️ Security Checklist

### ✅ Pre-Production

- [ ] **Environment Variables**
  - AUTH_SECRET минимум 32 символа (генерировать: `openssl rand -base64 32`)
  - ADMIN_ACCESS_KEY установлен и сложный
  - DATABASE_URL не содержит тестовые credentials
  - NODE_ENV="production"

- [ ] **Database Security**
  - ✅ Создать отдельного пользователя БД (не root)
  - ✅ Ограничить права доступа пользователя
  - ✅ Включить SSL для подключения (если remote DB)
  - ✅ Регулярные резервные копии

- [ ] **Admin Panel Protection**
  - ✅ ADMIN_ACCESS_KEY регулярно менять
  - ✅ Изменить пароли администраторов
  - ✅ Удалить test accounts
  - ✅ Включить VPN/IP whitelist (если возможно)

- [ ] **File Upload Security**
  - ✅ Проверить MIME types (в uploadLocal функции)
  - ✅ Ограничить размер файлов
  - ✅ Отсканировать загруженные файлы на вирусы (если critical)
  - ✅ Не давать права execute на загруженные файлы

- [ ] **SSL/TLS**
  - ✅ Установить SSL сертификат (Let's Encrypt)
  - ✅ Включить HTTPS redirect
  - ✅ secure flag в cookies (уже включен в production)

- [ ] **Headers & CORS**
  - ✅ Установить Content Security Policy (CSP)
  - ✅ Включить X-Frame-Options (clickjacking protection)
  - ✅ Настроить CORS для API endpoints

## 🔑 Secrets Management

### Генерирование AUTH_SECRET

```bash
# Linux/macOS
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((1..32 | ForEach-Object { [System.Random]::new().Next(256) } | ForEach-Object { [char]$_ }) -join ''))

# Или используй online генератор: https://generate-secret.vercel.app/
```

### Хранение Secrets

**НИКОГДА не коммитьте:**
- .env.local
- .env.production.local
- API keys
- Database credentials
- JWT secrets

**Используйте:**
- GitHub Secrets (для CI/CD)
- Vercel Environment Variables
- AWS Secrets Manager
- HashiCorp Vault

## 🚨 Common Vulnerabilities & Fixes

### 1. SQL Injection ✅ PROTECTED
- **Status:** ✅ Защищено (Prisma автоматически экранирует)
- **Код:** Все запросы используют Prisma ORM

### 2. XSS (Cross-Site Scripting) ✅ PROTECTED
- **Status:** ✅ Защищено (React автоматически экранирует)
- **Код:** Все данные экранируются автоматически в JSX

### 3. CSRF (Cross-Site Request Forgery) ⚠️ PARTIAL
- **Status:** ⚠️ Нужна реализация
- **Fix:** Добавить CSRF tokens для state-changing requests

```typescript
// Пример: Добавить CSRF token в форму
export async function generateCSRFToken() {
  const token = crypto.randomBytes(32).toString('hex')
  // Сохранить в сессию
  return token
}
```

### 4. Weak Authentication ✅ GOOD
- **Status:** ✅ Хорошо (JWT + bcrypt)
- **Current:** 24-hour sessions, 10 salt rounds

### 5. Missing Rate Limiting ⚠️ IMPLEMENT
- **Status:** ⚠️ Нужна реализация
- **Recommendation:** Использовать middleware

```typescript
// Пример middleware для rate limiting
import { Ratelimit } from "@upstash/ratelimit";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 h"),
});

// В middleware.ts
const { success } = await ratelimit.limit(clientIp);
if (!success) return new Response("Too many requests", { status: 429 });
```

### 6. Insecure Dependencies ⚠️ MONITOR
- **Status:** ⚠️ Регулярно проверять
- **Action:** `npm audit` еженедельно

```bash
# Проверить уязвимости
npm audit

# Автоматический fix
npm audit fix
```

### 7. Information Disclosure ✅ GOOD
- **Status:** ✅ Хорошо
- **Current:** Ошибки логируются, не показываются пользователю
- **Current:** Admin access скрыт (404 при неавторизованном доступе)

## 🔐 Session Security

### JWT Token Structure

```typescript
// lib/session.ts - уже имплементировано
const payload = {
  userId: string,      // Admin ID
  role?: string,       // admin | super_admin
  expiresAt: Date,     // 24 часа от создания
  iat: number,         // Issued at (auto)
  exp: number          // Expiration (auto)
}
```

### Cookie Security Settings

```typescript
// ✅ Production cookies
{
  httpOnly: true,      // Не доступны JavaScript (XSS protection)
  secure: true,        // Only HTTPS
  sameSite: 'strict',  // CSRF protection
  path: '/',
  maxAge: 86400        // 24 часа
}
```

## 🛡️ Middleware Protection

### Admin Panel Access Flow

```
1. Request → /admin
   ↓
2. Middleware проверяет:
   - Есть ли cookie 'admin_gatekeeper'? 
   - Если нет → 404 (скрываем админку)
   - Если да → продолжить
   ↓
3. Проверяем JWT токен в 'admin_session'
   - Валиден? → Пропускаем
   - Невалиден? → /admin/login
   ↓
4. Маршрут загружается
```

### Environment Checks

```typescript
// ✅ Автоматические проверки (lib/session.ts)
if (!SECRET_KEY && process.env.NODE_ENV === 'production') {
  throw new Error('❌ AUTH_SECRET is not defined in production!')
}

if (SECRET_KEY.length < 32 && NODE_ENV === 'production') {
  throw new Error('❌ AUTH_SECRET must be at least 32 characters!')
}
```

## 📊 Audit Logging

### Все действия логируются:

- ✅ Вход/выход пользователя (LOGIN/LOGOUT)
- ✅ Создание контента (CREATE News/Event/etc)
- ✅ Изменение контента (UPDATE)
- ✅ Удаление контента (DELETE)
- ✅ Ошибки (ERROR)
- ✅ Отказ в доступе (ACCESS_DENIED)

### Просмотр логов

```bash
# Через Prisma Studio
npx prisma studio

# Через админ панель
# → /admin/logs
```

## 🔄 Password Security

### Хеширование пароля

```typescript
// ✅ Текущая реализация (app/admin/actions.ts)
import bcrypt from 'bcryptjs'

// При создании
const password_hash = bcrypt.hashSync(password, 10)  // 10 salt rounds

// При проверке
const isValid = bcrypt.compareSync(password, admin.password_hash)
```

### Требования к паролю (Рекомендуемые)

- Минимум 8 символов
- Содержит заглавные буквы (A-Z)
- Содержит строчные буквы (a-z)
- Содержит цифры (0-9)
- Содержит спецсимволы (!@#$%^&*)

```typescript
// Добавить валидацию в lib/validations.ts
export const passwordSchema = z.string()
  .min(8, 'Пароль минимум 8 символов')
  .regex(/[A-Z]/, 'Нужна заглавная буква')
  .regex(/[a-z]/, 'Нужна строчная буква')
  .regex(/[0-9]/, 'Нужна цифра')
  .regex(/[!@#$%^&*]/, 'Нужен спецсимвол')
```

## 📱 Two-Factor Authentication (Рекомендуется)

```bash
# Установить
npm install speakeasy qrcode

# Использование
import speakeasy from 'speakeasy'

// Генерирование TOTP
const secret = speakeasy.generateSecret({
  name: 'StudentBiz Admin',
  issuer: 'StudentBiz'
})

// Проверка кода
const verified = speakeasy.totp.verify({
  secret: secret.base32,
  encoding: 'base32',
  token: userInputCode
})
```

## 🔗 API Security Headers

```typescript
// next.config.mjs - добавить
export default {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ]
      }
    ]
  }
}
```

## 📈 Monitoring & Alerts

### Рекомендуемые сервисы:

1. **Error Tracking:** Sentry
2. **Performance:** DataDog / New Relic
3. **Uptime Monitoring:** Uptime Robot / Pingdom
4. **Security:** Fail2Ban (для IP banning)
5. **Logs:** CloudWatch / Papertrail

## 🚀 Deployment Checklist

Before going live:

```bash
# ✅ 1. Run security audit
npm audit

# ✅ 2. Check TypeScript
npx tsc --noEmit

# ✅ 3. Run linter
npm run lint

# ✅ 4. Build project
npm run build

# ✅ 5. Test locally
npm run dev

# ✅ 6. Set environment variables (Vercel/Server)
# DATABASE_URL, AUTH_SECRET, ADMIN_ACCESS_KEY, etc.

# ✅ 7. Run database migrations
npx prisma migrate deploy

# ✅ 8. Test admin panel access
# https://your-domain.com/admin?key=ADMIN_ACCESS_KEY

# ✅ 9. Check SSL certificate
# https://www.ssllabs.com/ssltest/

# ✅ 10. Monitor logs
# Check /admin/logs for any suspicious activity
```

## 🆘 Emergency Actions

### If Compromised:

1. **Immediately:**
   - [ ] Rotate AUTH_SECRET
   - [ ] Rotate ADMIN_ACCESS_KEY
   - [ ] Change all admin passwords
   - [ ] Review audit logs (/admin/logs)

2. **Within 24 hours:**
   - [ ] Check database backups
   - [ ] Scan server for malware
   - [ ] Review all recent logins
   - [ ] Check file integrity

3. **Communication:**
   - [ ] Notify users (if data exposed)
   - [ ] Document incident
   - [ ] Implement fixes
   - [ ] Monitor for further issues

---

**Last Updated:** January 28, 2026
**Severity:** HIGH PRIORITY
