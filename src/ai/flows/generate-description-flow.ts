
'use server';
/**
 * @fileOverview Un agente de IA para generar descripciones de imágenes.
 *
 * - generateImageDescription - Una función que maneja la generación de descripciones de imágenes.
 * - GenerateImageDescriptionInput - El tipo de entrada para la función.
 * - GenerateImageDescriptionOutput - El tipo de retorno para la función.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Hacer el esquema flexible para aceptar diferentes estructuras de perfil.
const ImagePromptProfileSchema = z.record(z.any());


const GenerateImageDescriptionInputSchema = z.object({
  componentType: z.string().describe('El componente o tipo de escena para la que se necesita la imagen (ej: Hero Section, Product Card).'),
  contextProfile: ImagePromptProfileSchema.describe('El perfil de contexto creativo que guía a la IA, obtenido de la base de datos.'),
});
export type GenerateImageDescriptionInput = z.infer<typeof GenerateImageDescriptionInputSchema>;

const GenerateImageDescriptionOutputSchema = z.object({
  description: z.string().describe('Una descripción de imagen sugerida, creativa y concisa, basada en el brief creativo.'),
});
export type GenerateImageDescriptionOutput = z.infer<typeof GenerateImageDescriptionOutputSchema>;

export async function generateImageDescription(input: GenerateImageDescriptionInput): Promise<GenerateImageDescriptionOutput> {
  return generateImageDescriptionFlow(input);
}

const descriptionGeneratorPrompt = ai.definePrompt({
  name: 'descriptionGeneratorPrompt',
  input: { schema: GenerateImageDescriptionInputSchema },
  output: { schema: GenerateImageDescriptionOutputSchema },
  prompt: `Eres un director de arte para la tienda de e-commerce "PrecioHogar".
Tu tarea es generar una idea de imagen creativa y concisa (máximo 30 palabras) para un componente específico, basándote en un brief creativo.

**BRIEF CREATIVO (Perfil de Estilo):**
- **Estilo y Atmósfera:** Apunta a un estilo "{{contextProfile.style}}" y una atmósfera "{{contextProfile.mood}}".
- **Composición:** Utiliza una composición del tipo "{{contextProfile.composition}}".
- **Iluminación:** La iluminación debe ser "{{contextProfile.lighting}}".
{{#if contextProfile.extras}}
- **Detalles Adicionales:** {{contextProfile.extras}}.
{{/if}}

**Componente de la Aplicación:** {{{componentType}}}

Ahora, basándote en toda esta información, genera una descripción creativa y atractiva para la imagen.
`,
});

const generateImageDescriptionFlow = ai.defineFlow(
  {
    name: 'generateImageDescriptionFlow',
    inputSchema: GenerateImageDescriptionInputSchema,
    outputSchema: GenerateImageDescriptionOutputSchema,
  },
  async (input) => {
    const response = await descriptionGeneratorPrompt(input);
    return response.output!;
  }
);
