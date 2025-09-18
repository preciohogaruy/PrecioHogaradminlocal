
'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useForm, useForm as useFormManual } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, Sparkles, Upload, Image as ImageIcon, Copy, Check, FileJson, Wand2, X } from 'lucide-react';
import { analyzeImageStyle, type AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


const styleFormSchema = z.object({
  image: z.any().refine(file => file instanceof File, 'Se requiere una imagen.'),
});
type StyleFormValues = z.infer<typeof styleFormSchema>;

const manualJsonSchema = z.object({
  jsonContent: z.string().refine((val) => {
    try {
      const parsed = JSON.parse(val);
      // Validar la estructura del JSON
      return 'style' in parsed && 'composition' in parsed && 'lighting' in parsed && 'mood' in parsed;
    } catch (e) {
      return false;
    }
  }, { message: 'El JSON no es válido o no tiene la estructura requerida (style, composition, lighting, mood).' }),
});
type ManualJsonValues = z.infer<typeof manualJsonSchema>;


interface StyleGeneratorFormProps {
  onAnalysisComplete: (result: AnalyzeImageStyleOutput | null) => void;
  analysisResult: AnalyzeImageStyleOutput | null;
  onReset: () => void;
}

export function StyleGeneratorForm({ onAnalysisComplete, analysisResult, onReset }: StyleGeneratorFormProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<StyleFormValues>({
    resolver: zodResolver(styleFormSchema)
  });

  const manualForm = useFormManual<ManualJsonValues>({
    resolver: zodResolver(manualJsonSchema),
    defaultValues: { jsonContent: '' },
  });

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(URL.createObjectURL(file));
      form.setValue('image', file);
      onReset();
    }
  };

  const onAnalyzeSubmit = async (values: StyleFormValues) => {
    setIsAnalyzing(true);
    setServerError(null);
    onAnalysisComplete(null);

    try {
      const imageDataUri = await fileToDataUri(values.image);
      const result = await analyzeImageStyle({ imageDataUri });
      
      onAnalysisComplete(result);
      toast.success('Análisis Completado', {
        description: 'Se ha extraído el perfil de estilo de la imagen.',
      });
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      const errorMessage = error instanceof Error ? error.message : 'No se pudo analizar la imagen. Inténtalo de nuevo.';
      setServerError(errorMessage);
      toast.error('Error de Análisis', {
        description: errorMessage,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onManualSubmit = (values: ManualJsonValues) => {
    try {
      const parsedJson = JSON.parse(values.jsonContent);
      onAnalysisComplete(parsedJson);
      toast.success('JSON Cargado', {
        description: 'El perfil de estilo ha sido cargado y está listo para guardarse.',
      });
    } catch (error) {
      // Zod ya se encarga de la validación, esto es un fallback.
      manualForm.setError('jsonContent', { message: 'El formato del JSON es inválido.' });
    }
  };

  const handleCopy = () => {
    if (!analysisResult) return;
    const jsonString = JSON.stringify(analysisResult, null, 2);
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    toast.success('Copiado', {
      description: 'El perfil JSON ha sido copiado al portapapeles.',
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLocalReset = () => {
    onReset();
    form.reset();
    manualForm.reset();
    setPreviewUrl(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
            <div className='flex justify-between items-start'>
                <div>
                    <CardTitle>1. Generar Perfil</CardTitle>
                    <CardDescription>Elige un método para crear o cargar tu perfil de estilo.</CardDescription>
                </div>
                {analysisResult && (
                    <Button variant="ghost" size="sm" onClick={handleLocalReset}>
                        <X className="mr-2 h-4 w-4" />
                        Empezar de nuevo
                    </Button>
                )}
            </div>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="ia" className="w-full">
                <TabsList className='grid w-full grid-cols-2'>
                    <TabsTrigger value="ia"><Sparkles className="mr-2"/>Analizar con IA</TabsTrigger>
                    <TabsTrigger value="manual"><FileJson className="mr-2"/>Usar JSON Existente</TabsTrigger>
                </TabsList>
                <TabsContent value="ia">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onAnalyzeSubmit)} className="space-y-6 pt-6">
                        <div className="flex flex-col sm:flex-row gap-6 items-start">
                            <div className="w-full sm:w-1/2 lg:w-1/3 space-y-4">
                            <div className="aspect-square relative w-full bg-muted rounded-lg overflow-hidden border">
                                {previewUrl ? (
                                <Image src={previewUrl} alt="Vista previa" layout="fill" objectFit="contain" />
                                ) : (
                                <div className="flex flex-col items-center justify-center h-full text-sm text-muted-foreground p-4 text-center">
                                    <ImageIcon className="w-10 h-10 mb-2"/>
                                    Sube una imagen para analizar
                                </div>
                                )}
                            </div>
                            <Input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                className="hidden"
                                accept="image/png, image/jpeg, image/webp"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload className="w-4 h-4 mr-2" />
                                {previewUrl ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
                            </Button>
                            </div>

                            <div className="w-full sm:w-1/2 lg:w-2/3 flex flex-col justify-center items-center h-full text-center p-4">
                                <p className="text-muted-foreground mb-4">
                                    Una vez que hayas cargado una imagen, presiona el botón para que la IA extraiga su perfil de estilo.
                                </p>
                                <Button
                                    type="submit"
                                    disabled={!form.watch('image') || isAnalyzing || !!analysisResult}
                                >
                                    {isAnalyzing ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    )}
                                    {isAnalyzing ? 'Analizando...' : 'Analizar Estilo con IA'}
                                </Button>
                            </div>
                        </div>
                        
                        {serverError && (
                            <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{serverError}</AlertDescription>
                            </Alert>
                        )}
                        </form>
                    </Form>
                </TabsContent>
                <TabsContent value="manual">
                    <Form {...manualForm}>
                        <form onSubmit={manualForm.handleSubmit(onManualSubmit)} className="space-y-6 pt-6">
                            <FormField
                                control={manualForm.control}
                                name="jsonContent"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Contenido JSON del Estilo</FormLabel>
                                    <FormControl>
                                        <Textarea
                                        placeholder='Pega aquí tu JSON. Debe incluir "style", "composition", "lighting" y "mood".'
                                        rows={10}
                                        {...field}
                                        disabled={!!analysisResult}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="flex justify-end">
                                <Button type="submit" disabled={!!analysisResult}>
                                    <Wand2 className="mr-2" />
                                    Cargar Perfil desde JSON
                                </Button>
                            </div>
                        </form>
                    </Form>
                </TabsContent>
            </Tabs>
        
        </CardContent>
      </Card>

      <AnimatePresence>
        {(isAnalyzing || analysisResult) && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>2. Perfil de Estilo Cargado</CardTitle>
                <CardDescription>
                  Este es el perfil JSON que se guardará. Puedes copiarlo o proceder a guardarlo.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isAnalyzing ? (
                  <div className="flex items-center justify-center h-48 text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : analysisResult ? (
                  <div className="relative">
                    <Textarea
                      readOnly
                      value={JSON.stringify(analysisResult, null, 2)}
                      className="bg-muted font-mono text-sm h-72"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                      onClick={handleCopy}
                    >
                      {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
