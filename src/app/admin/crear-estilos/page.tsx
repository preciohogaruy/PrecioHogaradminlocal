
'use client';

import { useState, useEffect } from 'react';
import { StyleGeneratorForm } from '@/components/admin/crear-estilos/StyleGeneratorForm';
import { SaveStyleForm } from '@/components/admin/crear-estilos/SaveStyleForm';
import type { AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';
import { AnimatePresence, motion } from 'framer-motion';
import type { ImageType } from '@prisma/client';
import { getImageTypes } from '@/app/actions/image-types';

export default function CreateStylePage() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeImageStyleOutput | null>(null);
  const [imageTypes, setImageTypes] = useState<ImageType[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);

  useEffect(() => {
    const fetchImageTypes = async () => {
        try {
            const types = await getImageTypes();
            setImageTypes(types);
        } catch (error) {
            console.error("Failed to fetch image types", error);
            // Optionally, show a toast or error message to the user
        } finally {
            setIsLoadingTypes(false);
        }
    };
    
    fetchImageTypes();
  }, []);

  const handleNewImageType = (newType: ImageType) => {
    setImageTypes(prev => [...prev, newType].sort((a, b) => a.name.localeCompare(b.name)));
  };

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
                        onNewImageType={handleNewImageType}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
}
