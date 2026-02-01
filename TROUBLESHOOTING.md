# 🐛 Troubleshooting Guide

## Common Issues & Solutions

### 🔴 "Error: Cannot find module '@/lib/db'"

**Symptoms:** Red squiggly lines in VS Code, build fails

**Causes:**
- Path alias not recognized
- TypeScript cache corrupted
- tsconfig.json not found

**Solutions:**

```bash
# 1. Clear cache and reinstall
rm -rf .next node_modules package-lock.json
npm install

# 2. Reload VS Code
# Ctrl+Shift+P → "Developer: Reload Window"

# 3. Verify tsconfig.json has paths:
# {
#   "compilerOptions": {
#     "paths": {
#       "@/*": ["./*"]
#     }
#   }
# }

# 4. Restart terminal
npm run dev
```

---

### 🔴 "Error: connect ECONNREFUSED 127.0.0.1:3306"

**Symptoms:** Cannot connect to MySQL database

**Causes:**
- MySQL server not running
- Wrong host/port
- Database doesn't exist
- Wrong credentials

**Solutions:**

```bash
# 1. Check if MySQL is running (Windows)
# Task Manager → Services → MySQL80 (should be Running)
# Or open MySQL Command Line Client

# 2. Check if MySQL is running (Mac/Linux)
mysql -u root -p
# If error → MySQL not running

# 3. Start MySQL
# Windows: Open Services, find MySQL80, click "Start"
# Mac: brew services start mysql
# Linux: sudo systemctl start mysql

# 4. Test connection manually
mysql -u root -p -e "SHOW DATABASES;"

# 5. Verify DATABASE_URL format
# ✅ mysql://user:password@localhost:3306/dbname
# ❌ Don't include trailing slash!

# 6. Create database if missing
mysql -u root -p -e "CREATE DATABASE studentbiz CHARACTER SET utf8mb4;"

# 7. Test connection with Prisma
npx prisma db push
```

---

### 🔴 "Error: Invalid DATABASE_URL format"

**Symptoms:** "Invalid `prisma.datasource.db` - the URL must start with the protocol"

**Causes:**
- Missing/incorrect DATABASE_URL
- Format error
- Special characters not URL-encoded

**Solutions:**

```bash
# Check .env.local has DATABASE_URL
cat .env.local | grep DATABASE_URL

# Correct format:
# mysql://[username]:[password]@[host]:[port]/[database]

# Examples:
# ✅ mysql://root:password@localhost:3306/studentbiz
# ✅ mysql://admin:p@ssw0rd@db.example.com:3306/studentbiz
# ❌ mysql://root:p@ssword@localhost:3306/studentbiz (@ in password needs encoding)

# If password has special chars, URL-encode them:
# @ → %40
# : → %3A
# # → %23
# Example: password "p@ss:word"
# mysql://root:p%40ss%3Aword@localhost:3306/studentbiz

# Generate proper URL online:
# https://www.urlencoder.org/

# Test connection
npx prisma db push
```

---

### 🔴 "AUTH_SECRET is not defined" error

**Symptoms:** Server crash on startup in production

**Causes:**
- Missing AUTH_SECRET environment variable
- Empty AUTH_SECRET value
- Too short secret (< 32 chars in production)

**Solutions:**

```bash
# 1. Generate AUTH_SECRET
openssl rand -base64 32

# 2. Add to .env.local
AUTH_SECRET="your-generated-secret-here"

# 3. Verify length is >= 32 characters
echo $AUTH_SECRET | wc -c  # Should be >= 32

# 4. Restart server
npm run dev

# 5. If deploying to Vercel:
# Project Settings → Environment Variables
# Add: AUTH_SECRET = your-secret
# Re-deploy
```

---

### 🔴 "Admin panel shows 404"

**Symptoms:** /admin route returns 404, but it's not actually 404

**Causes:**
- Missing 'admin_gatekeeper' cookie
- Middleware blocked access
- Wrong ADMIN_ACCESS_KEY

**Solutions:**

```bash
# 1. Check ADMIN_ACCESS_KEY is set
echo $ADMIN_ACCESS_KEY

# 2. Access with correct key
# http://localhost:3000/admin?key=YOUR_ADMIN_ACCESS_KEY

# 3. Clear browser cookies
# DevTools → Application → Cookies → delete all from localhost:3000

# 4. Check middleware.ts is configured correctly
# Should check for pathname.startsWith('/admin')

# 5. Check .env.local
ADMIN_ACCESS_KEY="your-secret-key"

# 6. Restart dev server
npm run dev
```

---

### 🔴 "Login failed: Invalid password"

**Symptoms:** Can't login even with correct credentials

**Causes:**
- Wrong password
- Admin user not created
- Password was changed

**Solutions:**

```bash
# 1. Verify admin exists
npx prisma studio
# Open admins table, check if user exists

# 2. Reset admin password
npx ts-node create-admin.ts
# Creates new admin, overwrites if exists

# 3. Or manually via Prisma Studio:
# Open admins table
# Edit existing admin
# Generate new password hash:
# Go to https://bcrypt-generator.com/
# Hash your password
# Update password_hash field

# 4. Test login with new credentials
# http://localhost:3000/admin/login
```

---

### 🔴 "POST /admin/... returns 403"

**Symptoms:** Form submission fails with 403 Forbidden

**Causes:**
- Session expired
- JWT token invalid
- Not authenticated
- CSRF token missing

**Solutions:**

```bash
# 1. Check if logged in
# DevTools → Application → Cookies
# Look for 'admin_session' cookie
# If missing → log in again

# 2. Check token validity
# Token expires in 24 hours
# If session > 24h old → re-login

# 3. Clear and re-login
# Delete 'admin_session' cookie
# DevTools → Application → Cookies → Delete
# Go to /admin/login
# Login again

# 4. Check middleware security
# Make sure middleware.ts allows POST requests
# Should not block authenticated requests

# 5. Test with GET first
# If /admin works but POST fails
# Check that forms use 'action' prop:
// ✅ <form action={createNews}>
// ❌ <form onSubmit={handleSubmit}>
```

---

### 🔴 File upload fails silently

**Symptoms:** Upload button seems to work but file not saved

**Causes:**
- File size too large
- Wrong file type
- Permissions issue
- Disk space full

**Solutions:**

```bash
# 1. Check file size
# Default limit: 100mb (in next.config.mjs)
# Check uploaded file is < 100mb

# 2. Check file type
# Allowed: jpg, png, gif, webp, mp4, mov, avi
# Check uploadLocal() in app/admin/actions.ts

# 3. Check folder permissions
chmod 755 public/uploads
chmod 755 public/uploads/news
chmod 755 public/uploads/gallery

# 4. Check disk space
df -h  # Linux/Mac
disk usage  # Windows

# 5. Check server logs
npm run dev 2>&1 | grep -i upload

# 6. Test upload with curl
curl -F "file=@test.jpg" http://localhost:3000/api/upload

# 7. Check if using S3
# Make sure S3_* env vars are set
# Test S3 credentials
aws s3 ls --profile your-profile
```

---

### 🔴 Database migration fails

**Symptoms:** "Error: P3005" or migration won't complete

**Causes:**
- Missing database
- Conflicting migrations
- Schema conflicts
- Network timeout

**Solutions:**

```bash
# 1. Check database exists
mysql -u root -p -e "SHOW DATABASES;" | grep studentbiz

# 2. Create if missing
mysql -u root -p -e "CREATE DATABASE studentbiz;"

# 3. Reset migrations (⚠️ DELETES ALL DATA)
npx prisma migrate reset
# When prompted, type 'y'

# 4. If migrations folder corrupted
rm -rf prisma/migrations
npx prisma migrate dev --name init

# 5. Check schema has no errors
npx prisma validate

# 6. Manually apply migration
npx prisma db push

# 7. If stuck, use nuclear option
mysql -u root -p
> DROP DATABASE studentbiz;
> CREATE DATABASE studentbiz;
> EXIT;

npx prisma migrate deploy
```

---

### 🔴 "Cannot read property 'userId' of null" in admin actions

**Symptoms:** Error when trying to edit/delete content

**Causes:**
- Session not found
- User not authorized
- Session expired

**Solutions:**

```bash
# 1. Check session exists
// In action, add:
const session = await getSession()
console.log('Session:', session)  // Should not be null

# 2. Verify getSession() works
// lib/session.ts should return SessionPayload or null

# 3. Check cookie is valid
// DevTools → Application → Cookies
// 'admin_session' should exist and look like JWT

# 4. Add type safety
// Don't just check if (session)
// Check if (session?.userId)
```

---

### 🔴 TypeScript errors: "Type 'unknown' is not assignable to type..."

**Symptoms:** Red squiggly lines in VS Code

**Causes:**
- Type mismatch
- Missing type annotation
- Prisma types not generated

**Solutions:**

```bash
# 1. Generate Prisma types
npx prisma generate

# 2. Check tsconfig.json
# strict: true is good for catching errors

# 3. Add type annotations where needed
// ❌ const result = await prisma.news.findMany()
// ✅ const result: News[] = await prisma.news.findMany()

# 4. Use Prisma types
import type { News, Event } from '@prisma/client'

# 5. Restart TS server
# VS Code: Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

---

### 🔴 Build fails: "Module not found"

**Symptoms:** `npm run build` fails with import error

**Causes:**
- File doesn't exist
- Wrong import path
- Circular import
- Extension missing

**Solutions:**

```bash
# 1. Check file exists
ls -la lib/db.ts
# If not found → create it

# 2. Check import path
// ✅ import { prisma } from '@/lib/db'
// ❌ import { prisma } from './db'  (if in app/ folder)
// ❌ import { prisma } from '@/lib/db.ts'  (don't include .ts)

# 3. Check for circular imports
# If A imports B and B imports A → circular

# 4. Full rebuild
rm -rf .next
npm run build

# 5. Check all imports in the file
grep -r "import.*from" app/admin/actions.ts
```

---

### 🔴 Slow performance / Timeouts

**Symptoms:** Pages take 10+ seconds to load

**Causes:**
- Database query is slow
- Missing database indexes
- Too much data loading
- N+1 query problem

**Solutions:**

```bash
# 1. Check database performance
npx prisma studio
# Run a query, check execution time

# 2. Add indexes to frequently queried columns
// prisma/schema.prisma
model News {
  id    Int  @id @default(autoincrement())
  title String
  @@index([title])  // Add this
}

# 3. Optimize Prisma queries
// ❌ SLOW: Loop and query
const news = await prisma.news.findMany()
for (const n of news) {
  const apps = await prisma.application.findMany({ where: { newsId: n.id } })
}

// ✅ FAST: Include related data
const news = await prisma.news.findMany({
  include: { applications: true }
})

# 4. Paginate large lists
const news = await prisma.news.findMany({
  take: 10,
  skip: (page - 1) * 10
})

# 5. Use Prisma Query Insights
npx prisma studio
# Click "Query" tab to see query times
```

---

## 🆘 Still Stuck?

1. **Check the logs:**
   ```bash
   npm run dev 2>&1 | tail -100
   ```

2. **Enable debug mode:**
   ```bash
   DEBUG=* npm run dev
   ```

3. **Check browser console:**
   - F12 → Console tab
   - Look for red errors

4. **Check database directly:**
   ```bash
   npx prisma studio
   ```

5. **Nuclear option - start fresh:**
   ```bash
   rm -rf .next node_modules .env.local
   npm install
   cp .env.example .env.local
   # Edit .env.local with correct values
   npm run dev
   ```

---

**Last Updated:** January 28, 2026
