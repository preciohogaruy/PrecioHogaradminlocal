
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import usersData from './data/users.json';
import categoriesData from './data/categorys.json';
import productsData from './data/products.json';
import imagetypeData from './data/imagetypes.json';
import imagepromptstyleData from './data/imagepromptstyles.json';
import relationsData from './data/relations.json';

const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding ...`);

    // Limpiar la base de datos en un orden que respete las dependencias
    console.log('Cleaning database...');
    await prisma.imagePromptStyleOnImageType.deleteMany({});
    await prisma.generatedPrompt.deleteMany({});
    await prisma.imagePromptStyle.deleteMany({});
    await prisma.imageType.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('Database cleaned.');

  // 1. Cargar Usuarios
  console.log('Creating users...');
  const userPromises = usersData.users.map(user => {
    return bcrypt.hash(user.password, 10).then(hashedPassword => ({
      ...user,
      password: hashedPassword,
    }));
  });

  const usersWithHashedPasswords = await Promise.all(userPromises);

  await prisma.user.createMany({
    data: usersWithHashedPasswords,
    skipDuplicates: true,
  });
  console.log(`${usersWithHashedPasswords.length} users created.`);


  // 2. Cargar Tipos de Imagen
  console.log('Seeding image types...');
  for (const imageType of imagetypeData.imagetypes) {
      await prisma.imageType.upsert({
          where: { id: imageType.id },
          update: { name: imageType.name },
          create: {
              id: imageType.id,
              name: imageType.name,
          }
      });
  }
  console.log('Image types seeded.');


  // 3. Cargar Estilos de Prompt de Imagen
  console.log('Seeding image prompt styles...');
  for (const style of imagepromptstyleData.imagepromptstyles) {
      await prisma.imagePromptStyle.upsert({
          where: { id: style.id },
          update: {
            name: style.name,
            styleJson: style.styleJson as any,
          },
          create: {
              id: style.id,
              name: style.name,
              styleJson: style.styleJson as any,
          }
      });
  }
  console.log('Image prompt styles seeded.');

  // 4. Cargar Relaciones entre Estilos y Tipos
  console.log('Seeding style-to-type relations...');
  await prisma.imagePromptStyleOnImageType.createMany({
    data: relationsData.relations,
    skipDuplicates: true,
  });
  console.log('Relations seeded.');

  // 5. Cargar Categorías
  console.log('Seeding categories...');
  for (const category of categoriesData.categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {
        description: category.description,
        tag: category.tag,
      },
      create: {
        name: category.name,
        description: category.description,
        tag: category.tag,
      },
    });
  }
  console.log('Categories seeded.');

  // Mapear IDs de categoría para una búsqueda rápida
  const allCategories = await prisma.category.findMany({ select: { id: true, name: true } });
  const categoryMap = new Map(allCategories.map(c => [c.name, c.id]));

  // 6. Cargar Productos
  console.log('Seeding products...');
  for (const product of productsData.products) {
    const categoryName = allCategories.find(c => c.id === product.categoryId)?.name;
    
    if (categoryName && categoryMap.has(categoryName)) {
      const categoryId = categoryMap.get(categoryName);
      if (categoryId) {
        await prisma.product.upsert({
          where: { productId: product.productId },
          update: {
            title: product.title,
            description: product.description,
            price: product.price,
            quantity: product.quantity,
            rating: product.rating,
            badge: product.badge,
            categoryId: categoryId,
            image: product.image,
            isActive: true,
          },
          create: {
            productId: product.productId,
            title: product.title,
            description: product.description,
            price: product.price,
            quantity: product.quantity,
            rating: product.rating,
            badge: product.badge,
            categoryId: categoryId,
            image: product.image,
          },
        });
      }
    } else {
      console.warn(`Category for product '${product.title}' not found. Skipping.`);
    }
  }
  console.log('Products seeded.');

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error('An error occurred during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
