/**
 * @fileOverview Guía de Gestión de Imágenes en Proyectos Next.js
 * 
 * Este archivo proporciona una referencia estructurada sobre dónde y cómo
 * manejar diferentes tipos de imágenes en un proyecto Next.js para optimizar
 * el rendimiento y la organización.
 */

export interface ImageGuideEntry {
  /** El tipo de imagen y su propósito general. */
  imageType: string;
  /** Dónde y cómo se implementa este tipo de imagen. */
  implementation: string;
  /** Un ejemplo de caso de uso práctico con código. */
  useCaseExample: string;
}

export const imageManagementGuide: ImageGuideEntry[] = [
  {
    imageType: "Logos, Iconos y Favicons (Imágenes de Marca)",
    implementation: `**Ubicación:** Carpeta \`/public\` en la raíz del proyecto.
**Implementación:** Se utiliza el componente \`<Image>\` de Next.js para logos e iconos en componentes como \`Navbar.tsx\` o \`Footer.tsx\`. El favicon se configura en los metadatos de \`layout.tsx\`.`,
    useCaseExample: `**Ejemplo de Logo en Navbar:**
\`\`\`jsx
import Image from 'next/image';

<Link href="/" className="flex items-center">
  <Image 
    src="/logotienda.svg" 
    alt="PrecioHogar Logo"
    width={40}
    height={40}
  />
</Link>
\`\`\`

**Ejemplo de Favicon en \`layout.tsx\`:**
\`\`\`ts
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // ...
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};
\`\`\`
`,
  },
  {
    imageType: "Imágenes de Fondo o Banners (Decorativas)",
    implementation: `**Ubicación:** Las imágenes se guardan en \`/public/banners/\` para organización.
**Implementación:** Se aplica como imagen de fondo usando clases de Tailwind CSS (\`bg-[url(...)]\`) directamente en el JSX de los componentes de sección.`,
    useCaseExample: `**Ejemplo en una Hero Section:**
\`\`\`jsx
function HeroSection() {
  return (
    <section className="relative h-screen bg-[url('/banners/hero-background.jpg')] bg-cover bg-center">
      {/* Superposición opcional para mejorar legibilidad del texto */}
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative z-10 flex h-full items-center justify-center">
        <h1 className="text-white text-5xl">Tu Tienda de Confianza</h1>
      </div>
    </section>
  );
}
\`\`\`
`,
  },
  {
    imageType: "Imágenes de Detalle de Contenido (Dinámicas)",
    implementation: `**Ubicación:** Las URLs de las imágenes se obtienen de una fuente externa (base de datos, CMS, API).
**Implementación:** Se utiliza el componente \`<Image>\` de Next.js, pasando la URL dinámica en la propiedad \`src\`. Es crucial configurar los dominios de las imágenes en \`next.config.js\`.`,
    useCaseExample: `**Ejemplo en una Tarjeta de Producto:**
\`\`\`jsx
import Image from 'next/image';

// Suponiendo que 'product' es un objeto con datos de la base de datos
function ProductCard({ product }) {
  return (
    <div className="border rounded-lg">
      <div className="relative aspect-square">
        <Image
          src={product.imageUrl} // ej: "https://mi-cdn.com/images/producto-123.jpg"
          alt={product.name}
          fill
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <h3>{product.name}</h3>
      </div>
    </div>
  );
}
\`\`\`
`,
  },
  {
    imageType: "Ilustraciones o Gráficos de Marketing (Estáticos)",
    implementation: `**Ubicación:** Se organizan en una carpeta dedicada, como \`/public/assets/\` o \`/public/illustrations/\`.
**Implementación:** Se insertan directamente en los componentes de React usando el componente \`<Image>\` de Next.js.`,
    useCaseExample: `**Ejemplo en una sección de características:**
\`\`\`jsx
import Image from 'next/image';

function Features() {
  return (
    <section>
      <h2>Nuestros Beneficios</h2>
      <div className="feature-item">
        <Image 
          src="/assets/entrega-rapida.png"
          alt="Ilustración de entrega rápida"
          width={100}
          height={100}
        />
        <p>Recibe tu pedido en 24 horas.</p>
      </div>
    </section>
  );
}
\`\`\`
`,
  },
];
