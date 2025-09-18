
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting the seeding process...');

  try {
    // 1. Limpiar la base de datos
    console.log('Cleaning database...');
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
    const relationsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'imagepromptstyleonimagetypes.json'), 'utf-8'));
    
    // 3. Crear Usuarios
    console.log('Creating users...');
    if (usersData && usersData.users && usersData.users.length > 0) {
        const usersToCreate = [];
        for (const user of usersData.users) {
            const hashedPassword = await bcrypt.hash(user.password, 10);
            usersToCreate.push({
                ...user,
                password: hashedPassword,
            });
        }
        await prisma.user.createMany({
            data: usersToCreate,
        });
    }

    // 4. Crear Tipos de Imagen
    console.log('Creating image types...');
    if (imagetypesData && imagetypesData.imagetypes) {
        await prisma.imageType.createMany({
            data: imagetypesData.imagetypes,
        });
    }

    // 5. Crear Estilos
    console.log('Creating styles...');
    if (imagepromptstylesData && imagepromptstylesData.imagepromptstyles) {
        await prisma.imagePromptStyle.createMany({
            data: imagepromptstylesData.imagepromptstyles,
        });
    }
    
    // 6. Crear Relaciones Estilo-Tipo
    console.log('Creating style-type relations...');
    if (relationsData && relationsData.relations) {
        await prisma.imagePromptStyleOnImageType.createMany({
            data: relationsData.relations,
        });
    }
    
    // 7. Crear Categorías
    console.log('Creating categories...');
    if (categoriesData && categoriesData.categories) {
        await prisma.category.createMany({
            data: categoriesData.categories,
        });
    }
    
    // 8. Crear Productos
    console.log('Creating products...');
    if (productsData && productsData.products) {
        await prisma.product.createMany({
            data: productsData.products,
        });
    }

    console.log('Seeding finished successfully!');

  } catch (e) {
    console.error('An error occurred during seeding:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
