/**
 * @fileOverview Script para descargar todos los datos de la base de datos Prisma
 * y guardarlos en archivos JSON en la carpeta prisma/data.
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const dataDir = path.join(__dirname, 'data');

async function main() {
  console.log('Starting data download from the database...');

  // Asegurarse de que el directorio 'data' exista
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('Created directory: prisma/data');
  }

  // 1. Descargar Usuarios
  try {
    const users = await prisma.user.findMany();
    // Excluimos la contraseña por seguridad al exportar
    const safeUsers = users.map(({ password, ...user }) => user);
    fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify({ users: safeUsers }, null, 2));
    console.log(`Successfully downloaded ${safeUsers.length} users to users.json`);
  } catch (error) {
    console.error('Error downloading users:', error);
  }

  // 2. Descargar Categorías
  try {
    const categories = await prisma.category.findMany();
    fs.writeFileSync(path.join(dataDir, 'categories.json'), JSON.stringify({ categories }, null, 2));
    console.log(`Successfully downloaded ${categories.length} categories to categories.json`);
  } catch (error) {
    console.error('Error downloading categories:', error);
  }

  // 3. Descargar Tipos de Imagen
  try {
    const imagetypes = await prisma.imageType.findMany();
    fs.writeFileSync(path.join(dataDir, 'imagetypes.json'), JSON.stringify({ imagetypes }, null, 2));
    console.log(`Successfully downloaded ${imagetypes.length} image types to imagetypes.json`);
  } catch (error) {
    console.error('Error downloading image types:', error);
  }

  // 4. Descargar Estilos de Prompt de Imagen
  try {
    const imagepromptstyles = await prisma.imagePromptStyle.findMany();
    fs.writeFileSync(path.join(dataDir, 'imagepromptstyles.json'), JSON.stringify({ imagepromptstyles }, null, 2));
    console.log(`Successfully downloaded ${imagepromptstyles.length} image prompt styles to imagepromptstyles.json`);
  } catch (error) {
    console.error('Error downloading image prompt styles:', error);
  }

  // 5. Descargar Productos
  try {
    const products = await prisma.product.findMany();
    fs.writeFileSync(path.join(dataDir, 'products.json'), JSON.stringify({ products }, null, 2));
    console.log(`Successfully downloaded ${products.length} products to products.json`);
  } catch (error) {
    console.error('Error downloading products:', error);
  }

  // 6. Descargar Relaciones (ImagePromptStyleOnImageType)
  try {
    const relations = await prisma.imagePromptStyleOnImageType.findMany();
    fs.writeFileSync(path.join(dataDir, 'relations.json'), JSON.stringify({ relations }, null, 2));
    console.log(`Successfully downloaded ${relations.length} style-to-type relations to relations.json`);
  } catch (error) {
    console.error('Error downloading relations:', error);
  }

  console.log('Data download finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
