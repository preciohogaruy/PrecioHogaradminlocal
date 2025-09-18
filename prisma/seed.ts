
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting the seeding process...');

  // 1. Limpiar la base de datos en orden inverso para evitar conflictos de claves foráneas
  console.log('Cleaning database...');
  await prisma.imagePromptStyleOnImageType.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.imagePromptStyle.deleteMany({});
  await prisma.imageType.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('Database cleaned.');

  // 2. Cargar datos de los archivos JSON
  const users = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'users.json'), 'utf-8'));
  const categories = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'categorys.json'), 'utf-8'));
  const imagetypes = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'imagetypes.json'), 'utf-8'));
  const imagepromptstyles = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'imagepromptstyles.json'), 'utf-8'));
  const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8'));
  const relations = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'relations.json'), 'utf-8'));

  // 3. Crear Usuarios (con hash de contraseña)
  console.log('Creating users...');
  for (const user of users.users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await prisma.user.create({
      data: {
        ...user,
        password: hashedPassword,
      },
    });
  }
  console.log('Users created.');

  // 4. Crear Tipos de Imagen
  console.log('Creating image types...');
  await prisma.imageType.createMany({
    data: imagetypes.imagetypes,
  });
  console.log('Image types created.');

  // 5. Crear Estilos de Prompt de Imagen
  console.log('Creating image prompt styles...');
  await prisma.imagePromptStyle.createMany({
    data: imagepromptstyles.imagepromptstyles.map((style: any) => ({
      ...style,
      styleJson: JSON.stringify(style.styleJson)
    })),
  });
  console.log('Image prompt styles created.');
  
  // 6. Crear Categorías
  console.log('Creating categories...');
  await prisma.category.createMany({
    data: categories.categories,
  });
  console.log('Categories created.');

  // 7. Crear Productos
  console.log('Creating products...');
  // Obtener un mapa de nombres de categoría a IDs para facilitar la búsqueda
  const categoryMap = (await prisma.category.findMany()).reduce((acc, cat) => {
    acc[cat.name] = cat.id;
    return acc;
  }, {} as Record<string, number>);

  for (const product of products.products) {
    const categoryId = categoryMap[product.categoryName];
    if (categoryId) {
      await prisma.product.create({
        data: {
          title: product.title,
          description: product.description,
          price: product.price,
          quantity: product.quantity,
          image: product.image,
          rating: product.rating,
          badge: product.badge,
          productId: product.productId,
          isActive: product.isActive,
          categoryId: categoryId,
        },
      });
    }
  }
  console.log('Products created.');

  // 8. Crear Relaciones entre Estilos y Tipos de Imagen
  console.log('Creating style-to-image-type relations...');
  await prisma.imagePromptStyleOnImageType.createMany({
      data: relations.relations,
  });
  console.log('Relations created.');

}

main()
  .catch((e) => {
    console.error('An error occurred during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('Seeding finished.');
  });
