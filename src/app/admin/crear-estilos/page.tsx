
'use client';

import { useState } from 'react';
import { StyleGeneratorForm } from '@/components/admin/crear-estilos/StyleGeneratorForm';
import { SaveStyleForm } from '@/components/admin/crear-estilos/SaveStyleForm';
import type { AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';
import { AnimatePresence, motion } from 'framer-motion';

export default function CreateStylePage() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeImageStyleOutput | null>(null);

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
                        onStyleSaved={() => setAnalysisResult(null)}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
}
