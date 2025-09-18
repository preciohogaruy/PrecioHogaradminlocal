
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs/promises';

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // 1. Limpiar la base de datos
    console.log('Cleaning database...');
    // El orden es importante para evitar violaciones de clave foránea
    await prisma.imagePromptStyleOnImageType.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.imagePromptStyle.deleteMany();
    await prisma.imageType.deleteMany();
    await prisma.user.deleteMany();
    
    // 2. Cargar datos de los archivos JSON
    const usersData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'users.json'), 'utf-8'));
    const categoriesData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'categories.json'), 'utf-8'));
    const imageTypesData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'imagetypes.json'), 'utf-8'));
    const imagePromptStylesData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'imagepromptstyles.json'), 'utf-8'));
    const productsData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'products.json'), 'utf-8'));
    const relationsData = JSON.parse(await fs.readFile(path.join(__dirname, 'data', 'relations.json'), 'utf-8'));

    // 3. Crear Usuarios
    console.log('Creating users...');
    for (const user of usersData) {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        await prisma.user.create({
            data: {
                ...user,
                password: hashedPassword,
            },
        });
    }

    // 4. Crear Tipos de Imagen
    console.log('Creating image types...');
    await prisma.imageType.createMany({
        data: imageTypesData,
    });

    // 5. Crear Estilos de Prompt
    console.log('Creating image prompt styles...');
    for (const style of imagePromptStylesData) {
        await prisma.imagePromptStyle.create({
            data: {
                name: style.name,
                styleJson: JSON.stringify(style.styleJson),
            },
        });
    }
    
    // 6. Crear Relaciones entre Estilos y Tipos de Imagen
    console.log('Creating style-to-image-type relations...');
    const allStyles = await prisma.imagePromptStyle.findMany();
    const allImageTypes = await prisma.imageType.findMany();
    const stylesMap = new Map(allStyles.map(s => [s.name, s.id]));
    const imageTypesMap = new Map(allImageTypes.map(it => [it.name, it.id]));

    for (const relation of relationsData.styleToImageType) {
        const styleId = stylesMap.get(relation.styleName);
        if (styleId) {
            for (const imageTypeName of relation.imageTypeNames) {
                const imageTypeId = imageTypesMap.get(imageTypeName);
                if (imageTypeId) {
                    await prisma.imagePromptStyleOnImageType.create({
                        data: {
                            styleId: styleId,
                            imageTypeId: imageTypeId,
                        },
                    });
                }
            }
        }
    }

    // 7. Crear Categorías
    console.log('Creating categories...');
    await prisma.category.createMany({
        data: categoriesData,
    });

    // 8. Crear Productos
    console.log('Creating products...');
    const allCategories = await prisma.category.findMany();
    const categoriesMap = new Map(allCategories.map(c => [c.name, c.id]));

    for (const product of productsData) {
        const categoryId = categoriesMap.get(product.categoryName);
        if (categoryId) {
            // Generar productId secuencial
            const lastProduct = await prisma.product.findFirst({
                where: { productId: { startsWith: product.productIdPrefix } },
                orderBy: { productId: 'desc' },
            });

            let newNumber = 1;
            if (lastProduct) {
                const lastNumber = parseInt(lastProduct.productId.replace(product.productIdPrefix, ''), 10);
                newNumber = lastNumber + 1;
            }
            const productId = `${product.productIdPrefix}${String(newNumber).padStart(3, '0')}`;
            
            await prisma.product.create({
                data: {
                    productId: productId,
                    title: product.title,
                    description: product.description,
                    price: product.price,
                    quantity: product.quantity,
                    rating: product.rating,
                    badge: product.badge,
                    image: product.image,
                    isActive: product.isActive,
                    categoryId: categoryId,
                },
            });
        }
    }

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
