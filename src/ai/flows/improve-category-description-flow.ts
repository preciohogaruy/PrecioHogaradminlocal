'use server';
/**
 * @fileOverview Un agente de IA para mejorar las descripciones de categorías de productos.
 *
 * - improveCategoryDescription - Una función que refina una descripción de categoría existente.
 * - ImproveCategoryDescriptionInput - El tipo de entrada para la función.
 * - ImproveCategoryDescriptionOutput - El tipo de retorno para la función.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImproveCategoryDescriptionInputSchema = z.object({
  categoryName: z.string().describe('El nombre de la categoría.'),
  currentDescription: z.string().describe('La descripción actual de la categoría.'),
});
export type ImproveCategoryDescriptionInput = z.infer<typeof ImproveCategoryDescriptionInputSchema>;

const ImproveCategoryDescriptionOutputSchema = z.object({
  improvedDescription: z.string().describe('La nueva descripción mejorada para la categoría.'),
});
export type ImproveCategoryDescriptionOutput = z.infer<typeof ImproveCategoryDescriptionOutputSchema>;


export async function improveCategoryDescription(input: ImproveCategoryDescriptionInput) {
  return await improveCategoryDescriptionFlow(input);
}


const improveDescriptionPrompt = ai.definePrompt({
  name: 'improveCategoryDescriptionPrompt',
  input: { schema: ImproveCategoryDescriptionInputSchema },
  output: { schema: ImproveCategoryDescriptionOutputSchema },
  prompt: `Eres un copywriter experto en marketing y SEO para la tienda de e-commerce "PrecioHogar".
Tu tarea es tomar la descripción de una categoría de producto y mejorarla.

La nueva descripción debe ser:
-   **Atractiva y Vendedora:** Anima al cliente a explorar los productos.
-   **Descriptiva:** Menciona los tipos de productos que se pueden encontrar.
-   **Optimizada para SEO:** Utiliza palabras clave relevantes de forma natural.
-   **Tono:** Amigable, cercano y profesional.
-   **Longitud:** Idealmente entre 150 y 250 caracteres.

**Nombre de la Categoría:** {{{categoryName}}}
**Descripción Actual:** {{{currentDescription}}}

Ahora, genera la descripción mejorada.
`,
});

const improveCategoryDescriptionFlow = ai.defineFlow(
  {
    name: 'improveCategoryDescriptionFlow',
    inputSchema: ImproveCategoryDescriptionInputSchema,
    outputSchema: ImproveCategoryDescriptionOutputSchema,
  },
  async (input) => {
    const response = await improveDescriptionPrompt(input);
    return response.output!;
  }
);
