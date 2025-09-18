
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { AnalyzeImageStyleOutput } from '@/ai/flows/analyze-image-style-flow';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Save, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createStyle } from '@/app/actions/styles';

const saveStyleFormSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
});

type SaveStyleFormValues = z.infer<typeof saveStyleFormSchema>;

interface SaveStyleFormProps {
  styleProfile: AnalyzeImageStyleOutput;
  onStyleSaved: () => void;
}

export function SaveStyleForm({ styleProfile, onStyleSaved }: SaveStyleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<SaveStyleFormValues>({
    resolver: zodResolver(saveStyleFormSchema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = async (values: SaveStyleFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('styleJson', JSON.stringify(styleProfile, null, 2));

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
          Dale un nombre a este perfil de estilo para poder reutilizarlo fácilmente en el Generador de Prompts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isSubmitting}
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

