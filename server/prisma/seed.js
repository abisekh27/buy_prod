require('dotenv').config();
const prisma = require('../src/config/prisma');

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Seed Categories
  const categoriesData = [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Clothing', slug: 'clothing' },
    { name: 'Books', slug: 'books' },
    { name: 'Home & Garden', slug: 'home-garden' },
    { name: 'Sports', slug: 'sports' },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = saved;
  }
  console.log('✅ Categories seeded');

  // 2. Seed Users (used in LoginPage quick test accounts)
  const usersData = [
    {
      name: 'John Doe',
      email: 'john@gmail.com',
      password: 'deepika',
      role: 'customer',
    },
    {
      name: 'Admin Deepak',
      email: 'admin@ecommerce.com',
      password: 'deepak',
      role: 'admin',
    },
     {
      name: 'Abisekh',
      email: 'abisekh@gmail.com',
      password: 'Abisekh',
      role: 'customer',
    }
  ];

  for (const u of usersData) {
    await prisma.users.upsert({
      where: { email: u.email },
      update: {
        password: u.password,
        role: u.role,
        name: u.name,
      },
      create: u,
    });
  }
  console.log('✅ Demo Users seeded: john@gmail.com / deepika and admin@ecommerce.com / deepak');

  // 3. Seed Sample Products
  const sampleProducts = [
    {
      category_id: categories['electronics'].id,
      name: 'Sony WH-1000XM5 Wireless Headphones',
      description: 'Industry-leading noise cancellation with premium sound quality and 30-hour battery life.',
      price: 29999.00,
      stock: 25,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['electronics'].id,
      name: 'Apple Watch Series 9 GPS',
      description: 'Advanced health sensors, bright Always-On display, and faster S9 SiP chip.',
      price: 41900.00,
      stock: 18,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['clothing'].id,
      name: 'Classic Organic Cotton T-Shirt',
      description: 'Ultra-soft, 100% certified organic cotton crewneck tee for everyday comfort.',
      price: 1299.00,
      stock: 100,
      image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['clothing'].id,
      name: 'Slim Fit Stretch Denim Jeans',
      description: 'Modern slim fit jeans crafted with durable stretch cotton denim.',
      price: 2499.00,
      stock: 45,
      image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['books'].id,
      name: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      description: 'Even bad code can function. But if code is not clean, it can bring a development organization to its knees.',
      price: 1850.00,
      stock: 60,
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['home-garden'].id,
      name: 'Ergonomic High-Back Mesh Desk Chair',
      description: 'Breathable mesh back with adjustable lumbar support and 3D armrests for long work sessions.',
      price: 14500.00,
      stock: 12,
      image: 'https://images.unsplash.com/photo-1580481077195-c3a82145d875?w=800&auto=format&fit=crop&q=60',
    },
    {
      category_id: categories['sports'].id,
      name: 'Pro Non-Slip Eco Yoga Mat (6mm)',
      description: 'High-density cushioning with anti-tear dual-layer grip for yoga, pilates, and fitness workouts.',
      price: 1999.00,
      stock: 35,
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=60',
    },
  ];

  for (const prod of sampleProducts) {
    const existing = await prisma.products.findFirst({
      where: { name: prod.name },
    });

    if (!existing) {
      const created = await prisma.products.create({
        data: {
          category_id: prod.category_id,
          name: prod.name,
          description: prod.description,
          price: prod.price,
          stock: prod.stock,
          status: 'active',
          product_images: {
            create: {
              image_url: prod.image,
            },
          },
        },
      });
      console.log(`  + Product: ${created.name}`);
    }
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
