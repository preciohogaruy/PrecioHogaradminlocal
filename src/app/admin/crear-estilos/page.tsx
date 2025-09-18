
'use client';

import { useState, useEffect } from 'react';
import { StyleGeneratorForm } from '@/components/admin/crear-estilos/StyleGeneratorForm';
import { SaveStyleForm } from '@/components/admin/crear-estilos/SaveStyleForm';
import type { AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';
import { AnimatePresence, motion } from 'framer-motion';
import type { ImageType } from '@prisma/client';

// NOTE: This is a placeholder as we can't perform server-side data fetching directly
// in this client component on initial load without a useEffect hook or a server component wrapper.
// In a real scenario, this data would be fetched.
const getImageTypes = async (): Promise<ImageType[]> => {
    // This is a mock function. In a real app, you would fetch this from your DB.
    // We can't use top-level await in this client component.
    // The actual fetching logic will be inside useEffect.
    return [];
};


export default function CreateStylePage() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeImageStyleOutput | null>(null);
  const [imageTypes, setImageTypes] = useState<ImageType[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);

  // We can't use server-side data fetching here, so we fetch on the client.
  useEffect(() => {
    // This is a mock implementation. To make it real, you'd need an action or API route.
    // Let's assume we have a server action `getImageTypesAction`.
    const fetchImageTypes = async () => {
        try {
            // Mocking the response as we don't have a server action yet.
            const types: ImageType[] = [
                { id: 1, name: 'Hero Section' },
                { id: 2, name: 'Product Card' },
                { id: 3, name: 'Banner Promocional' },
                { id: 4, name: 'Avatar' },
                { id: 5, name: 'Ilustración' }
            ];
            // In a real app: const types = await getImageTypesAction();
            setImageTypes(types);
        } catch (error) {
            console.error("Failed to fetch image types", error);
        } finally {
            setIsLoadingTypes(false);
        }
    };
    
    fetchImageTypes();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <header className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Extractor de Estilos de Imagen con IA
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Sube una imagen de referencia para que la IA analice su estilo, composición, iluminación y atmósfera. Genera un perfil JSON listo para usar en tus prompts.
            </p>
        </header>
        <StyleGeneratorForm 
            onAnalysisComplete={setAnalysisResult} 
            analysisResult={analysisResult} 
        />
        <AnimatePresence>
            {analysisResult && (
                 <motion.div
                    key="save-form"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    <SaveStyleForm 
                        styleProfile={analysisResult} 
                        imageTypes={imageTypes}
                        isLoadingTypes={isLoadingTypes}
                        onStyleSaved={() => setAnalysisResult(null)}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
}
