
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Importar los datos de los archivos JSON
import usersData from './data/users.json';
import categoriesData from './data/categorys.json';
import productsData from './data/products.json';
import imagetypesData from './data/imagetypes.json';
import imagepromptstylesData from './data/imagepromptstyles.json';
import relationsData from './data/relations.json';

const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding ...`);

  // 1. Cargar Usuarios (con hash de contraseña)
  console.log('Seeding users...');
  for (const user of usersData.users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        password: hashedPassword,
      },
    });
  }
  console.log('Users seeded.');
  
  // 2. Cargar Tipos de Imagen
  console.log('Seeding image types...');
  for (const imageType of imagetypesData.imagetypes) {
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
  for (const style of imagepromptstylesData.imagepromptstyles) {
      await prisma.imagePromptStyle.upsert({
          where: { id: style.id },
          update: {
            name: style.name,
            styleJson: style.styleJson,
          },
          create: {
              id: style.id,
              name: style.name,
              styleJson: style.styleJson,
          }
      });
  }
  console.log('Image prompt styles seeded.');

  // 4. Cargar Relaciones entre Estilos y Tipos de Imagen
  console.log('Seeding relations for styles and types...');
  for (const relation of relationsData.relations) {
      // Usamos `upsert` para evitar errores si la relación ya existe
      await prisma.imagePromptStyleOnImageType.upsert({
          where: {
              imageTypeId_imagePromptStyleId: {
                  imageTypeId: relation.imageTypeId,
                  imagePromptStyleId: relation.imagePromptStyleId,
              },
          },
          update: {},
          create: {
              imageTypeId: relation.imageTypeId,
              imagePromptStyleId: relation.imagePromptStyleId,
          },
      });
  }
  console.log('Relations seeded.');
  
  // 5. Cargar Categorías
  console.log('Seeding categories...');
  for (const category of categoriesData.categorys) {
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
  const categoryMap = new Map(allCategories.map(c => [c.id, c.name]));

  // 6. Cargar Productos
  console.log('Seeding products...');
  for (const product of productsData.products) {
    // Usar upsert para crear o actualizar productos basados en un ID único
    if (categoryMap.has(product.categoryId)) {
      await prisma.product.upsert({
        where: { productId: product.productId },
        update: {
          title: product.title,
          description: product.description,
          price: product.price,
          quantity: product.quantity,
          rating: product.rating,
          badge: product.badge,
          categoryId: product.categoryId,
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
          categoryId: product.categoryId,
          image: product.image,
        },
      });
    } else {
      console.warn(`Category ID '${product.categoryId}' for product '${product.title}' not found. Skipping.`);
    }
  }
  console.log('Products seeded.');

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
