
// prisma/seed.ts

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting the seeding process...');

  try {
    // 0. Limpiar la base de datos
    console.log('Cleaning database...');
    // Eliminar en orden inverso para evitar violaciones de clave externa
    await prisma.imagePromptStyleOnImageType.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.imagePromptStyle.deleteMany({});
    await prisma.imageType.deleteMany({});
    console.log('Database cleaned.');

    // 1. Cargar datos desde los archivos JSON
    const dataPath = path.join(__dirname, 'data');
    
    const usersData = JSON.parse(fs.readFileSync(path.join(dataPath, 'users.json'), 'utf-8'));
    const categoriesData = JSON.parse(fs.readFileSync(path.join(dataPath, 'categorys.json'), 'utf-8'));
    const imagetypesData = JSON.parse(fs.readFileSync(path.join(dataPath, 'imagetypes.json'), 'utf-8'));
    const imagepromptstylesData = JSON.parse(fs.readFileSync(path.join(dataPath, 'imagepromptstyles.json'), 'utf-8'));
    const productsData = JSON.parse(fs.readFileSync(path.join(dataPath, 'products.json'), 'utf-8'));
    const relationsData = JSON.parse(fs.readFileSync(path.join(dataPath, 'relations.json'), 'utf-8'));

    // 2. Crear Usuarios
    console.log('Creating users...');
    for (const user of usersData.users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await prisma.user.create({
        data: {
          ...user,
          password: hashedPassword,
        },
      });
    }

    // 3. Crear Categorías
    console.log('Creating categories...');
    await prisma.category.createMany({
      data: categoriesData.categories,
      skipDuplicates: true,
    });

    // 4. Crear Tipos de Imagen
    console.log('Creating image types...');
    await prisma.imageType.createMany({
      data: imagetypesData.imagetypes,
      skipDuplicates: true,
    });

    // 5. Crear Estilos de Prompt
    console.log('Creating prompt styles...');
    await prisma.imagePromptStyle.createMany({
      data: imagepromptstylesData.imagepromptstyles,
      skipDuplicates: true,
    });
    
    // 6. Crear Productos
    console.log('Creating products...');
    await prisma.product.createMany({
        data: productsData.products,
        skipDuplicates: true,
    });

    // 7. Crear Relaciones
    console.log('Creating relations between styles and types...');
    await prisma.imagePromptStyleOnImageType.createMany({
      data: relationsData.relations,
      skipDuplicates: true,
    });


    console.log('Seeding finished successfully!');
  } catch (error) {
    console.error('An error occurred during seeding:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
