
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';
import type { ImageType } from '@prisma/client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Save, Loader2, AlertCircle, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createStyle } from '@/app/actions/styles';
import { createImageType } from '@/app/actions/image-types';
import { Skeleton } from '@/components/ui/skeleton';

const saveStyleFormSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  imageTypeIds: z.array(z.number()).refine((value) => value.some((item) => item), {
    message: 'Debes seleccionar al menos un tipo de imagen.',
  }),
});

type SaveStyleFormValues = z.infer<typeof saveStyleFormSchema>;

interface SaveStyleFormProps {
  styleProfile: AnalyzeImageStyleOutput;
  imageTypes: ImageType[];
  isLoadingTypes: boolean;
  onStyleSaved: () => void;
  onNewImageType: (newType: ImageType) => void;
}

export function SaveStyleForm({ styleProfile, imageTypes, isLoadingTypes, onStyleSaved, onNewImageType }: SaveStyleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddingType, setIsAddingType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<SaveStyleFormValues>({
    resolver: zodResolver(saveStyleFormSchema),
    defaultValues: {
      name: '',
      imageTypeIds: [],
    },
  });

  const handleAddImageType = async () => {
    if (!newTypeName.trim()) {
      toast.warning('El nombre del nuevo tipo no puede estar vacío.');
      return;
    }
    setIsAddingType(true);
    const result = await createImageType(newTypeName.trim());
    if (result.success && result.imageType) {
      toast.success(`Tipo de imagen "${result.imageType.name}" creado.`);
      onNewImageType(result.imageType);
      form.setValue('imageTypeIds', [...form.getValues('imageTypeIds'), result.imageType.id]);
      setNewTypeName('');
    } else {
      toast.error('Error al crear el tipo', { description: result.error });
    }
    setIsAddingType(false);
  };


  const onSubmit = async (values: SaveStyleFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('styleJson', JSON.stringify(styleProfile, null, 2));
    formData.append('imageTypeIds', JSON.stringify(values.imageTypeIds));

    const result = await createStyle(formData);

    if (result?.error) {
        setServerError(result.error);
        toast.error('Error al guardar el estilo', {
            description: result.error,
        });
        setIsSubmitting(false);
    } else {
        toast.success('Estilo guardado correctamente');
        form.reset();
        onStyleSaved();
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>3. Guardar Perfil de Estilo</CardTitle>
        <CardDescription>
          Dale un nombre a este perfil de estilo y asócialo a uno o más tipos de imagen para poder reutilizarlo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {serverError && (
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{serverError}</AlertDescription>
                </Alert>
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Estilo *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Estilo Cinematográfico Cálido" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="imageTypeIds"
              render={() => (
                <FormItem>
                    <div className="mb-4">
                        <FormLabel className="text-base">Asociar a Tipos de Imagen *</FormLabel>
                    </div>
                     {isLoadingTypes ? (
                        <div className="space-y-2">
                           {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-5 w-1/2" />)}
                        </div>
                    ) : (
                        <div className='space-y-4'>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {imageTypes.map((item) => (
                                <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="imageTypeIds"
                                    render={({ field }) => {
                                    return (
                                        <FormItem
                                        key={item.id}
                                        className="flex flex-row items-center space-x-3 space-y-0"
                                        >
                                        <FormControl>
                                            <Checkbox
                                            checked={field.value?.includes(item.id)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                ? field.onChange([...field.value, item.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                    (value) => value !== item.id
                                                    )
                                                );
                                            }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                            {item.name}
                                        </FormLabel>
                                        </FormItem>
                                    );
                                    }}
                                />
                                ))}
                            </div>
                            <div className="flex gap-2 items-center pt-4 border-t">
                                <Input 
                                    placeholder="Crear nuevo tipo de imagen"
                                    value={newTypeName}
                                    onChange={(e) => setNewTypeName(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddImageType(); }}}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleAddImageType}
                                    disabled={isAddingType}
                                >
                                    {isAddingType ? <Loader2 className="w-4 h-4 animate-spin"/> : <Plus className="w-4 h-4"/>}
                                    <span className="ml-2 hidden sm:inline">Agregar</span>
                                </Button>
                            </div>
                        </div>
                    )}
                    <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4 border-t">
              <Button
                type="submit"
                disabled={isSubmitting || isLoadingTypes}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isSubmitting ? 'Guardando...' : 'Guardar Estilo'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
