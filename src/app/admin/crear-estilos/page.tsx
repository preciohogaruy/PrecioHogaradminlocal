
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

  const handleReset = () => {
    setAnalysisResult(null);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <header className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Generador de Perfiles de Estilo
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Sube una imagen para que la IA la analice, o pega un JSON existente para guardarlo como un perfil de estilo reutilizable.
            </p>
        </header>
        <StyleGeneratorForm 
            onAnalysisComplete={setAnalysisResult} 
            analysisResult={analysisResult}
            onReset={handleReset}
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
                        onStyleSaved={handleReset}
                        onNewImageType={handleNewImageType}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
}
