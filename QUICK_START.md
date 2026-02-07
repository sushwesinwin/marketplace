# ⚡ Quick Start Guide - Get Running in 5 Minutes!

## ✅ Step-by-Step Checklist

### □ Step 1: Install Node.js (if not installed)
```bash
# Check if you have Node.js
node --version

# If not installed, download from: https://nodejs.org
# Need version 18 or higher
```

### □ Step 2: Install Dependencies
```bash
npm install
```
⏱️ This takes 2-3 minutes. Coffee time! ☕

### □ Step 3: Setup Database

**Option A: Use Neon (Easiest - Cloud Database)**
1. Go to https://neon.tech
2. Sign up (free)
3. Create new project
4. Copy connection string
5. Jump to Step 4

**Option B: Use Local PostgreSQL**
```bash
# Mac
brew install postgresql
brew services start postgresql
createdb marketplace

# Your DATABASE_URL:
# postgresql://postgres:password@localhost:5432/marketplace
```

### □ Step 4: Setup Environment Variables
```bash
# Copy example file
cp .env.example .env

# Edit .env file and add your values:
# 1. DATABASE_URL from Step 3
# 2. NEXTAUTH_SECRET (generate random string)
# 3. NEXTAUTH_URL (keep as http://localhost:3000)
```

**Generate NEXTAUTH_SECRET:**
```bash
# On Mac/Linux:
openssl rand -base64 32

# Copy the output and paste into .env
```

**Your .env should look like:**
```bash
DATABASE_URL="postgresql://user:pass@host:5432/db"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

### □ Step 5: Setup Database Tables
```bash
# Generate Prisma Client (creates TypeScript types)
npm run db:generate

# Create database tables
npm run db:push
```

### □ Step 6: Add Sample Data (Optional but Recommended)
```bash
npm run db:seed
```

This creates:
- 8 product categories
- 2 test accounts (buyer + seller)
- 5 sample products
- 1 test address

### □ Step 7: Start the Server
```bash
npm run dev
```

### □ Step 8: Open Your Browser
```
Open: http://localhost:3000
```

🎉 **You're done!**

## 🎓 Test It Out

### Login as Buyer
1. Go to http://localhost:3000
2. Click "Login" (top right)
3. Email: `buyer@test.com`
4. Password: `password123`
5. Browse products, add to cart, checkout!

### Login as Seller
1. Logout
2. Login with:
   - Email: `seller@test.com`
   - Password: `password123`
3. Click "Seller Dashboard"
4. View your products and stats
5. Click "Add Product" to create a new product

## 🗄️ View Database (Optional)
```bash
npm run db:studio
```
Opens database GUI at http://localhost:5555

## ❌ Troubleshooting

### "Cannot connect to database"
- Check if PostgreSQL is running
- Verify DATABASE_URL in .env
- Make sure database exists

### "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Port 3000 already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill

# Or use different port
npm run dev -- -p 3001
```

### "Prisma Client not generated"
```bash
npm run db:generate
```

## 📚 Next Steps

1. **Explore the code**
   - Every file has detailed comments
   - Start with `src/app/page.tsx` (homepage)

2. **Read documentation**
   - `README.md` - Project overview
   - `ARCHITECTURE.md` - How it works
   - `SETUP_GUIDE.md` - Detailed setup
   - `docs/` folder - 7 learning guides

3. **Build features**
   - Add edit product page
   - Implement search
   - Build admin dashboard

## 🚀 Deployment (When Ready)

### Deploy to Vercel (Free)
```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel

# Follow prompts
# Add environment variables in Vercel dashboard
```

## 💡 Tips

- **Save your work**: Initialize git and commit regularly
  ```bash
  git init
  git add .
  git commit -m "Initial commit"
  ```

- **Database backups**: Export your data periodically
  ```bash
  npm run db:studio
  # Use export feature
  ```

- **Learn by doing**: Break things! That's how you learn
  - Try modifying components
  - Add new features
  - Experiment with the database

## 🆘 Need Help?

1. Check `SETUP_GUIDE.md` for detailed troubleshooting
2. Read comments in the code files
3. Google specific error messages
4. Check Next.js documentation: https://nextjs.org/docs

---

**Happy coding! 🎉 You're ready to build!**
