# ⚡ Quick Start Guide (5 Minutes)

## 🚀 Fastest Way to Get Running

```bash
# 1. Install dependencies (1 min)
npm install

# 2. Setup environment (1 min)
cp .env.example .env.local
# Edit .env.local - update DATABASE_URL, AUTH_SECRET, ADMIN_ACCESS_KEY

# 3. Create admin user (1 min)
npx ts-node create-admin.ts

# 4. Run dev server (immediate)
npm run dev

# 5. Access admin (1 min)
# Visit: http://localhost:3000/admin?key=YOUR_ADMIN_ACCESS_KEY
# Login with credentials created in step 3
```

## 🔑 Key URLs

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Public site (homepage) |
| http://localhost:3000/en | English homepage |
| http://localhost:3000/hy | Armenian homepage |
| http://localhost:3000/admin | Admin panel (redirects to login) |
| http://localhost:3000/admin?key=... | Unlock admin (first access) |
| http://localhost:3000/admin/login | Admin login |
| http://localhost:5555 | Prisma Studio (database GUI) |

## 📝 .env.local Template

Copy this to `.env.local` and update:

```env
DATABASE_URL="mysql://user:password@localhost:3306/studentbiz"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
ADMIN_ACCESS_KEY="your-secret-admin-key"
NODE_ENV="development"
```

## 🆘 If Something Breaks

```bash
# Clear everything and restart
rm -rf .next node_modules
npm install
npm run dev

# Check database connection
npx prisma studio

# Recreate database (⚠️ DELETES DATA)
npx prisma migrate reset
```

## 📱 Admin Panel Features

After login, you can manage:
- **News** - Create/edit/delete news articles
- **Events** - Manage events and deadlines
- **Gallery** - Upload and organize photos/videos
- **Applications** - Review user applications
- **Settings** - Customize homepage
- **Users** - Manage admin accounts
- **Logs** - View audit trail

## 🎯 Next Steps

1. ✅ Get it running (this guide)
2. 📖 Read [SETUP.md](./SETUP.md) - Detailed setup
3. 🏗️ Read [ARCHITECTURE.md](./ARCHITECTURE.md) - How it works
4. 🔐 Read [SECURITY.md](./SECURITY.md) - Security checklist
5. 📚 Read [README_NEW.md](./README_NEW.md) - Full documentation

## 💻 IDE Setup (VS Code)

Recommended extensions:
- Prisma
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- REST Client
- Thunder Client (API testing)

## 🎨 Customize

- Colors: [tailwind.config.ts](./tailwind.config.ts)
- Translations: [dictionaries/en.json](./dictionaries/en.json), [dictionaries/hy.json](./dictionaries/hy.json)
- Database: [prisma/schema.prisma](./prisma/schema.prisma)
- Pages: [app/](./app/)

---

**Need more help? See [SETUP.md](./SETUP.md)**
