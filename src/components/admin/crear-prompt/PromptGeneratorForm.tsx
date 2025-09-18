
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { generateImagePrompt, type GenerateImagePromptOutput } from '@/ai/flows/generate-image-prompt-flow';
import { generateImageDescription } from '@/ai/flows/generate-description-flow';
import { saveGeneratedPrompt } from '@/app/actions/prompts';
import { Loader2, Sparkles, Copy, Check, Wand2, Image as ImageIcon, Milestone, BookOpen, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import type { ImagePromptStyle, ImageType } from '@prisma/client';
import { getImageTypes } from '@/app/actions/image-types';
import { getStylesByImageType } from '@/app/actions/styles';

const promptFormSchema = z.object({
  imageTypeId: z.string().min(1, 'Debes seleccionar un tipo de imagen.'),
  styleId: z.string().min(1, 'Debes seleccionar un perfil de estilo.'),
  userDescription: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
});

type PromptFormValues = z.infer<typeof promptFormSchema>;

const savePromptFormSchema = z.object({
    name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
});
type SavePromptFormValues = z.infer<typeof savePromptFormSchema>;

interface PromptGeneratorFormProps {
  initialStyles: ImagePromptStyle[];
}

const colorPalette = [
    { name: "Naranja Vibrante", value: "hsl(35, 100%, 58%)" },
    { name: "Azul Cielo", value: "hsl(205, 90%, 55%)" },
    { name: "Azul Oscuro", value: "hsl(215, 60%, 40%)" },
    { name: "Blancos y Grises Claros", value: "hsl(210, 40%, 98%)" },
];

export function PromptGeneratorForm({ initialStyles }: PromptGeneratorFormProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedPrompts, setGeneratedPrompts] = useState<GenerateImagePromptOutput | null>(null);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  
  const [imageTypes, setImageTypes] = useState<ImageType[]>([]);
  const [styles, setStyles] = useState<ImagePromptStyle[]>(initialStyles);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [isLoadingStyles, setIsLoadingStyles] = useState(false);


  const form = useForm<PromptFormValues>({
    resolver: zodResolver(promptFormSchema),
    defaultValues: {
      imageTypeId: '',
      styleId: '',
      userDescription: '',
    },
  });

  const saveForm = useForm<SavePromptFormValues>({
    resolver: zodResolver(savePromptFormSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    async function fetchTypes() {
      const types = await getImageTypes();
      setImageTypes(types);
      setIsLoadingTypes(false);
    }
    fetchTypes();
  }, []);

  const handleImageTypeChange = async (typeId: string) => {
    form.setValue('imageTypeId', typeId);
    form.setValue('styleId', ''); // Reset style selection
    form.setValue('userDescription', ''); // Reset description
    setGeneratedPrompts(null);
    
    if (!typeId) {
        setStyles(initialStyles);
        return;
    }
    
    setIsLoadingStyles(true);
    try {
        const fetchedStyles = await getStylesByImageType(parseInt(typeId));
        setStyles(fetchedStyles);
    } catch (error) {
        toast.error("Error al cargar estilos para este tipo de imagen.");
        setStyles([]);
    } finally {
        setIsLoadingStyles(false);
    }
  };


  const handleSuggestDescription = async () => {
    const styleId = form.getValues('styleId');
    if (!styleId) {
      form.setError('styleId', { message: 'Selecciona un perfil de estilo primero.' });
      return;
    }
    setIsSuggesting(true);
    try {
      const selectedStyle = styles.find(s => s.id === parseInt(styleId));
      if (!selectedStyle) {
        toast.error('Estilo no encontrado');
        return;
      }
      
      const contextProfile = JSON.parse(selectedStyle.styleJson);
      const imageType = imageTypes.find(it => it.id === parseInt(form.getValues('imageTypeId')));
      
      const result = await generateImageDescription({ 
        componentType: imageType?.name || 'Unknown', 
        contextProfile 
      });

      form.setValue('userDescription', result.description);
      form.clearErrors('userDescription');
      toast.success('Sugerencia Lista', {
        description: 'Se ha generado una descripción creativa para ti.',
      });
    } catch (error) {
      console.error('Error suggesting description:', error);
      toast.error('Error de IA', {
        description: 'No se pudo generar la sugerencia. Inténtalo de nuevo.',
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  const onSubmit = async (values: PromptFormValues) => {
    setIsGenerating(true);
    setGeneratedPrompts(null);
    try {
      const selectedStyle = styles.find(s => s.id === parseInt(values.styleId));
      if (!selectedStyle) {
        toast.error('Estilo no encontrado');
        setIsGenerating(false);
        return;
      }
      
      const contextProfile = JSON.parse(selectedStyle.styleJson);
      const imageType = imageTypes.find(it => it.id === parseInt(values.imageTypeId));

      const result = await generateImagePrompt({
        componentType: imageType?.name || 'Unknown',
        userDescription: values.userDescription,
        contextProfile,
      });

      setGeneratedPrompts(result);
    } catch (error) {
      console.error('Error generating prompt:', error);
      toast.error('Error de IA', {
        description: 'No se pudo generar el prompt. Inténtalo de nuevo.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const onSaveSubmit = async (values: SavePromptFormValues) => {
    if (!generatedPrompts) {
        toast.error('No hay prompts generados para guardar.');
        return;
    }
    setIsSaving(true);
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('imageTypeId', form.getValues('imageTypeId'));
    formData.append('styleId', form.getValues('styleId'));
    formData.append('userDescription', form.getValues('userDescription'));
    formData.append('geminiPrompt', generatedPrompts.geminiPrompt);
    formData.append('whiskPrompt', generatedPrompts.whiskPrompt);

    const result = await saveGeneratedPrompt(formData);

    if (result.success) {
        toast.success('Prompt guardado exitosamente');
        saveForm.reset();
        // Opcional: limpiar todo el formulario
        // form.reset();
        // setGeneratedPrompts(null);
    } else {
        toast.error('Error al guardar', { description: result.error });
    }
    setIsSaving(false);
  }

  const handleCopy = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [key]: true }));
    toast.success('Copiado', {
      description: `El prompt de ${key} ha sido copiado.`,
    });
    setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: false })), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Milestone className="w-6 h-6 text-primary"/>
                        <CardTitle>Paso 1: Describe tu Idea</CardTitle>
                    </div>
                    <CardDescription>Selecciona un tipo de imagen y un perfil de estilo, describe la imagen (o deja que la IA te ayude) y genera los prompts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                              control={form.control}
                              name="imageTypeId"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Tipo de Imagen *</FormLabel>
                                  <Select onValueChange={handleImageTypeChange} defaultValue={field.value}>
                                      <FormControl>
                                      <SelectTrigger disabled={isLoadingTypes}>
                                          <SelectValue placeholder={isLoadingTypes ? "Cargando tipos..." : "Selecciona un tipo"} />
                                      </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                      {imageTypes.map((type) => (
                                          <SelectItem key={type.id} value={String(type.id)}>
                                          {type.name}
                                          </SelectItem>
                                      ))}
                                      </SelectContent>
                                  </Select>
                                  <FormMessage />
                                  </FormItem>
                              )}
                          />
                          <FormField
                              control={form.control}
                              name="styleId"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Perfil de Estilo *</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingStyles || !form.watch('imageTypeId')}>
                                      <FormControl>
                                      <SelectTrigger>
                                          <SelectValue placeholder={isLoadingStyles ? "Cargando estilos..." : "Selecciona un estilo"} />
                                      </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {styles.length === 0 && !isLoadingStyles && <p className='p-2 text-xs text-muted-foreground'>No hay estilos para este tipo.</p>}
                                        {styles.map((style) => (
                                            <SelectItem key={style.id} value={String(style.id)}>
                                            {style.name}
                                            </SelectItem>
                                        ))}
                                      </SelectContent>
                                  </Select>
                                  <FormMessage />
                                  </FormItem>
                              )}
                          />
                        </div>
                        
                        <FormField
                            control={form.control}
                            name="userDescription"
                            render={({ field }) => (
                                <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>Descripción de la Imagen *</FormLabel>
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={handleSuggestDescription}
                                        disabled={isSuggesting || !form.watch('styleId')}
                                        className="text-primary hover:bg-primary/10"
                                    >
                                        {isSuggesting ? <Loader2 className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4" />}
                                        <span className="ml-2">Sugerir con IA</span>
                                    </Button>
                                </div>
                                <FormControl>
                                    <Textarea placeholder="Ej: Un set de herramientas modernas y elegantes sobre una mesa de trabajo limpia y ordenada." rows={4} {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end pt-4 border-t">
                        <Button
                            type="submit"
                            className="bg-primary text-primary-foreground"
                            disabled={isGenerating || isSuggesting}
                        >
                            {isGenerating ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                            <Wand2 className="w-4 h-4 mr-2" />
                            )}
                            {isGenerating ? 'Generando...' : 'Generar Prompts'}
                        </Button>
                        </div>
                    </form>
                    </Form>
                </CardContent>
            </Card>

            <AnimatePresence>
                {isGenerating && (
                     <motion.div
                        key="loading"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Card>
                             <CardHeader>
                                <div className="flex items-center gap-3">
                                    <Loader2 className="w-6 h-6 text-primary animate-spin"/>
                                    <CardTitle>Generando Magia...</CardTitle>
                                </div>
                                <CardDescription>La IA está creando los prompts optimizados. Por favor, espera un momento.</CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center justify-center h-40">
                                <p className="text-muted-foreground">Creando escena detallada y prompts finales...</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {generatedPrompts && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-8"
                    >
                        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                             <CardHeader>
                                <div className="flex items-center gap-3">
                                    <Milestone className="w-6 h-6 text-green-600"/>
                                    <CardTitle className="text-green-900 dark:text-green-300">Paso 2: Prompts Generados</CardTitle>
                                </div>
                                <CardDescription className="text-green-800 dark:text-green-400">Aquí están los prompts optimizados. ¡Listos para copiar o guardar!</CardDescription>
                            </CardHeader>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ImageIcon className="w-5 h-5 text-blue-500" />
                                    <span>Prompt para Gemini (Nano Banana)</span>
                                </CardTitle>
                                <CardDescription>Optimizado para un estilo fotográfico y cinematográfico.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    <Textarea
                                        readOnly
                                        value={generatedPrompts.geminiPrompt}
                                        className="bg-muted font-mono text-sm h-32"
                                    />
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                                        onClick={() => handleCopy('Gemini', generatedPrompts.geminiPrompt)}
                                    >
                                        {copiedStates['Gemini'] ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-orange-500" />
                                    <span>Prompt para Whisk de Google</span>
                                </CardTitle>
                                <CardDescription>Estructurado en Asunto, Escena y Estilo para máxima precisión.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    <Textarea
                                        readOnly
                                        value={generatedPrompts.whiskPrompt}
                                        className="bg-muted font-mono text-sm h-48"
                                    />
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                                        onClick={() => handleCopy('Whisk', generatedPrompts.whiskPrompt)}
                                    >
                                        {copiedStates['Whisk'] ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                 <div className="flex items-center gap-3">
                                    <Save className="w-6 h-6 text-primary"/>
                                    <CardTitle>Paso 3: Guardar Prompt</CardTitle>
                                </div>
                                <CardDescription>Dale un nombre a este conjunto de prompts para guardarlo en tu base de datos.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Form {...saveForm}>
                                    <form onSubmit={saveForm.handleSubmit(onSaveSubmit)} className="space-y-4">
                                        <FormField
                                            control={saveForm.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel>Nombre del Prompt *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Ej: Prompt para Banner de Herramientas" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="flex justify-end">
                                            <Button type="submit" disabled={isSaving}>
                                                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                                {isSaving ? 'Guardando...' : 'Guardar Prompt'}
                                            </Button>
                                        </div>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        <Card className="h-fit">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary"/>
                    <CardTitle>Guía de Colores</CardTitle>
                </div>
                <CardDescription>La IA usará estos colores de la marca como base para generar las imágenes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {colorPalette.map(color => (
                    <div key={color.name} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: color.value }}></div>
                        <span className="text-sm font-medium">{color.name}</span>
                    </div>
                ))}
            </CardContent>
        </Card>
    </div>
  );
}
