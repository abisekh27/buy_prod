const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Electronics', slug: 'electronics', description: 'Electronic gadgets and devices' },
    { name: 'Clothing',    slug: 'clothing',    description: 'Apparel and fashion items' },
    { name: 'Books',       slug: 'books',       description: 'Books and literature' },
    { name: 'Home & Garden', slug: 'home-garden', description: 'Home decor and gardening' },
    { name: 'Sports',      slug: 'sports',      description: 'Sports equipment and gear' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  console.log('✅ Seed completed:', categories.length, 'categories inserted');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
