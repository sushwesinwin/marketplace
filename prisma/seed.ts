import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // 1. Create categories
  console.log('📁 Creating categories...')

  const categories = [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Clothing', slug: 'clothing' },
    { name: 'Home & Garden', slug: 'home-garden' },
    { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
    { name: 'Books', slug: 'books' },
    { name: 'Toys & Games', slug: 'toys-games' },
    { name: 'Beauty & Health', slug: 'beauty-health' },
    { name: 'Food & Beverages', slug: 'food-beverages' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
  }

  console.log(`✅ Created ${categories.length} categories`)

  // 2. Create a test buyer account
  console.log('👤 Creating test buyer account...')

  const hashedPassword = await bcrypt.hash('password123', 12)

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@test.com' },
    update: {},
    create: {
      email: 'buyer@test.com',
      password: hashedPassword,
      name: 'Test Buyer',
      role: 'BUYER',
    },
  })

  console.log('✅ Created test buyer: buyer@test.com (password: password123)')

  // 3. Create a test seller account
  console.log('👨‍💼 Creating test seller account...')

  const seller = await prisma.user.upsert({
    where: { email: 'seller@test.com' },
    update: {},
    create: {
      email: 'seller@test.com',
      password: hashedPassword,
      name: 'Test Seller',
      role: 'SELLER',
    },
  })

  // 4. Create seller profile for the test seller
  const sellerProfile = await prisma.sellerProfile.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id,
      shopName: 'Test Shop',
      description: 'A test shop for demonstration purposes',
      kpayNumber: '09123456789',
      waveNumber: '09987654321',
      commissionRate: 10,
      isApproved: true,
      isActive: true,
    },
  })

  console.log('✅ Created test seller: seller@test.com (password: password123)')
  console.log(`✅ Created seller profile: ${sellerProfile.shopName}`)

  // 5. Create sample products
  console.log('📦 Creating sample products...')

  const electronicsCategory = await prisma.category.findUnique({
    where: { slug: 'electronics' },
  })

  const clothingCategory = await prisma.category.findUnique({
    where: { slug: 'clothing' },
  })

  const sampleProducts = [
    {
      name: 'Wireless Bluetooth Headphones',
      slug: 'wireless-bluetooth-headphones',
      description: 'High-quality wireless headphones with noise cancellation. Perfect for music lovers and commuters. Features 30-hour battery life and premium sound quality.',
      price: 85000,
      comparePrice: 120000,
      stock: 50,
      categoryId: electronicsCategory?.id,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800',
      ],
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Smart Watch Series 5',
      slug: 'smart-watch-series-5',
      description: 'Latest smartwatch with fitness tracking, heart rate monitor, and GPS. Water resistant up to 50m. Compatible with iOS and Android.',
      price: 250000,
      comparePrice: 350000,
      stock: 30,
      categoryId: electronicsCategory?.id,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
      ],
      isActive: true,
      isFeatured: true,
    },
    {
      name: 'Cotton T-Shirt - Classic Fit',
      slug: 'cotton-t-shirt-classic-fit',
      description: 'Premium 100% cotton t-shirt. Comfortable, breathable, and durable. Available in multiple colors. Perfect for everyday wear.',
      price: 15000,
      comparePrice: null,
      stock: 100,
      categoryId: clothingCategory?.id,
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
      ],
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Denim Jeans - Slim Fit',
      slug: 'denim-jeans-slim-fit',
      description: 'Classic slim-fit denim jeans. Durable and stylish. Made from premium denim fabric with stretch for comfort.',
      price: 45000,
      comparePrice: 65000,
      stock: 75,
      categoryId: clothingCategory?.id,
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800',
      ],
      isActive: true,
      isFeatured: false,
    },
    {
      name: 'Laptop Stand Aluminum',
      slug: 'laptop-stand-aluminum',
      description: 'Ergonomic aluminum laptop stand. Improves posture and increases airflow. Compatible with all laptop sizes up to 17 inches.',
      price: 35000,
      comparePrice: null,
      stock: 45,
      categoryId: electronicsCategory?.id,
      images: [
        'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800',
      ],
      isActive: true,
      isFeatured: true,
    },
  ]

  for (const product of sampleProducts) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        sellerId: sellerProfile.id,
      },
    })
  }

  console.log(`✅ Created ${sampleProducts.length} sample products`)

  // 6. Create a test address for the buyer
  console.log('📍 Creating test address...')

  await prisma.address.upsert({
    where: { id: 'test-address-id' },
    update: {},
    create: {
      id: 'test-address-id',
      userId: buyer.id,
      name: 'Test Buyer',
      phone: '09123456789',
      address: '123 Main Street',
      city: 'Yangon',
      township: 'Kamayut',
      isDefault: true,
    },
  })

  console.log('✅ Created test address')

  console.log('\n🎉 Seeding completed successfully!')
  console.log('\n📝 Test Accounts:')
  console.log('   Buyer:  buyer@test.com  / password123')
  console.log('   Seller: seller@test.com / password123')
  console.log('\n💡 You can now log in and test the marketplace!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
