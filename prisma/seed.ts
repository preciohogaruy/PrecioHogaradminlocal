
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Limpiar la base de datos en un orden que respete las relaciones
  await prisma.imagePromptStyleOnImageType.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.imagePromptStyle.deleteMany({});
  await prisma.imageType.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('Previous data cleaned.');

  // --- Crear Usuario ---
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@preciohogar.com',
      password: hashedPassword,
      phone: '099123456',
      address: 'Av. Principal 1234, Montevideo',
      deliveryNotes: 'Entregar en portería.',
    },
  });
  console.log(`Created user: ${user.name}`);

  // --- Crear Tipos de Imagen ---
  const heroType = await prisma.imageType.create({ data: { name: 'Hero Section' } });
  const productCardType = await prisma.imageType.create({ data: { name: 'Product Card' } });
  const categoryBannerType = await prisma.imageType.create({ data: { name: 'Category Banner' } });
  const marketingCardType = await prisma.imageType.create({ data: { name: 'Marketing Card' } });
  console.log('Created image types.');

  // --- Crear Estilo de Prompt de Imagen ---
  const cinematicStyle = await prisma.imagePromptStyle.create({
    data: {
      name: 'Fotografía Cinematográfica de Producto',
      styleJson: {
        style: 'Fotografía de producto cinematográfica y profesional',
        composition: 'Primer plano con fondo desenfocado (bokeh), regla de los tercios',
        lighting: 'Iluminación de estudio dramática con sombras marcadas y luz de relleno suave',
        mood: 'Elegante, moderno y sofisticado',
        extras: 'Uso de texturas naturales como madera oscura, metal cepillado y textiles de alta calidad.',
      },
      imageTypes: {
        create: [
          { imageTypeId: heroType.id },
          { imageTypeId: productCardType.id },
          { imageTypeId: marketingCardType.id },
        ],
      },
    },
  });
  console.log(`Created image prompt style: ${cinematicStyle.name}`);

  // --- Crear Categorías ---
  const categoriesData = [
    { id: 1, name: 'Baño', tag: 'BAN', description: 'Accesorios, organización y productos para tu baño.' },
    { id: 2, name: 'Dormitorio', tag: 'DOR', description: 'Ropa de cama, almohadas, muebles y decoración para tu dormitorio.' },
    { id: 3, name: 'Herramientas', tag: 'HER', description: 'Las mejores herramientas para tus proyectos de hogar y jardín.' },
    { id: 4, name: 'Otros', tag: 'OTR', description: 'Descubre una variedad de productos para diferentes necesidades.' },
    { id: 5, name: 'Cuidado Personal', tag: 'CPE', description: 'Productos para tu bienestar, belleza y cuidado personal.' },
    { id: 6, name: 'Hogar', tag: 'HOG', description: 'Todo lo que necesitas para equipar y decorar tu casa.' },
    { id: 7, name: 'Cocina', tag: 'COC', description: 'Electrodomésticos, utensilios y accesorios para tu cocina.' },
    { id: 8, name: 'Tecnologia', tag: 'TEC', description: 'Lo último en tecnología y gadgets para un hogar inteligente.' },
  ];
  await prisma.category.createMany({ data: categoriesData });
  console.log('Created categories.');

  // --- Crear Productos ---
  const productsData = [
    // Baño
    { productId: 'BAN001', title: 'Set de Toallas de Algodón Egipcio', description: 'Juego de 3 toallas ultrasuaves y absorbentes. Incluye toalla de baño, de manos y de rostro.', price: 2500, quantity: 150, categoryId: 1, rating: 4.8, badge: 'Más Vendido' },
    { productId: 'BAN002', title: 'Dispensador de Jabón Automático', description: 'Dispensador de jabón sin contacto con sensor infrarrojo. Moderno y higiénico.', price: 1800, quantity: 200, categoryId: 1, rating: 4.6 },

    // Dormitorio
    { productId: 'DOR001', title: 'Acolchado de Plumas Sintéticas 2 Plazas', description: 'Acolchado hipoalergénico para todas las estaciones. Suave, ligero y cálido.', price: 4500, quantity: 80, categoryId: 2, rating: 4.9, badge: 'Nuevo Ingreso' },
    { productId: 'DOR002', title: 'Almohada Viscoelástica Memory Foam', description: 'Almohada ergonómica que se adapta a la forma de tu cuello y cabeza.', price: 2200, quantity: 120, categoryId: 2, rating: 4.7 },

    // Herramientas
    { productId: 'HER001', title: 'Taladro Inalámbrico 18V con Kit', description: 'Potente taladro con 2 baterías de litio y set de 50 accesorios. Ideal para cualquier proyecto.', price: 7500, quantity: 60, categoryId: 3, rating: 4.9, badge: 'Exclusivo Online' },

    // Cuidado Personal
    { productId: 'CPE001', title: 'Secador de Pelo Iónico Profesional', description: 'Secador de 2200W con tecnología iónica para un cabello brillante y sin frizz.', price: 3800, quantity: 90, categoryId: 5, rating: 4.8 },

    // Hogar
    { productId: 'HOG001', title: 'Aspiradora Robot Inteligente', description: 'Aspiradora autónoma con mapeo láser y control por app. Limpia tus pisos sin esfuerzo.', price: 15000, quantity: 40, categoryId: 6, rating: 4.7, badge: 'Oferta' },
    { productId: 'HOG002', title: 'Set de 3 Macetas de Cerámica', description: 'Macetas decorativas de diseño moderno en tres tamaños. Perfectas para interiores.', price: 2800, quantity: 110, categoryId: 6, rating: 4.5 },

    // Cocina
    { productId: 'COC001', title: 'Freidora de Aire 5.5L Digital', description: 'Cocina saludable con un 85% menos de grasa. Panel táctil con 11 programas preestablecidos.', price: 6500, quantity: 100, categoryId: 7, rating: 4.8 },
    { productId: 'COC002', title: 'Batería de Cocina Antiadherente 10 Piezas', description: 'Set completo de ollas y sartenes con recubrimiento de teflón de alta durabilidad.', price: 8900, quantity: 70, categoryId: 7, rating: 4.6 },

    // Tecnología
    { productId: 'TEC001', title: 'Asistente de Voz Inteligente', description: 'Controla tu música, luces y dispositivos inteligentes solo con tu voz. Sonido de alta fidelidad.', price: 4200, quantity: 130, categoryId: 8, rating: 4.9, badge: 'Más Vendido' },
    { productId: 'TEC002', title: 'Cámara de Seguridad WiFi 1080p', description: 'Cámara de vigilancia con visión nocturna, detección de movimiento y audio bidireccional.', price: 3500, quantity: 150, categoryId: 8, rating: 4.7 },
  ];

  for (const pData of productsData) {
    await prisma.product.create({
      data: {
        ...pData,
        image: `https://picsum.photos/seed/${pData.productId}/600/600`, // Placeholder image
      },
    });
  }
  console.log('Created products.');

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
