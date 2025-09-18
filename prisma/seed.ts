
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting the seeding process...');

  // 1. Limpiar la base de datos
  console.log('Cleaning database...');
  // Orden de eliminación inverso al de creación para evitar conflictos de foreign key
  await prisma.imagePromptStyleOnImageType.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.imagePromptStyle.deleteMany({});
  await prisma.imageType.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('Database cleaned.');

  // 2. Cargar datos desde los archivos JSON
  const usersData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'users.json'), 'utf-8'));
  const categoriesData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'categorys.json'), 'utf-8'));
  const imagetypesData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'imagetypes.json'), 'utf-8'));
  const imagepromptstylesData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'imagepromptstyles.json'), 'utf-8'));
  const productsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8'));
  const relationsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'relations.json'), 'utf-8'));

  // 3. Crear Usuarios
  console.log('Creating users...');
  if (usersData && usersData.users && usersData.users.length > 0) {
    const usersToCreate = await Promise.all(
        usersData.users.map(async (user: any) => {
            const hashedPassword = await bcrypt.hash(user.password, 10);
            return {
                ...user,
                password: hashedPassword,
            };
        })
    );
    await prisma.user.createMany({
        data: usersToCreate,
    });
    console.log(`${usersToCreate.length} users created.`);
  } else {
    console.log('No users to create.');
  }

  // 4. Crear Tipos de Imagen
  console.log('Creating image types...');
  await prisma.imageType.createMany({
    data: imagetypesData.imagetypes,
  });
  console.log(`${imagetypesData.imagetypes.length} image types created.`);

  // 5. Crear Categorías
  console.log('Creating categories...');
  await prisma.category.createMany({
    data: categoriesData.categories,
  });
  console.log(`${categoriesData.categories.length} categories created.`);
  
  // 6. Crear Estilos de Prompt
  console.log('Creating image prompt styles...');
  await prisma.imagePromptStyle.createMany({
    data: imagepromptstylesData.styles,
  });
  console.log(`${imagepromptstylesData.styles.length} image prompt styles created.`);

  // 7. Crear Productos
  console.log('Creating products...');
  await prisma.product.createMany({
    data: productsData.products,
  });
  console.log(`${productsData.products.length} products created.`);
  
  // 8. Crear Relaciones
  console.log('Creating style-to-type relations...');
  await prisma.imagePromptStyleOnImageType.createMany({
    data: relationsData.relations,
  });
  console.log(`${relationsData.relations.length} relations created.`);

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('An error occurred during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
