
import { getGeneratedPrompts } from '@/app/actions/prompts';
import { PromptClient } from '@/components/admin/ver-prompt/PromptClient';
import type { GeneratedPrompt as GeneratedPromptWithRelations } from '@prisma/client';

// Prisma's generated types for relations can be complex. Let's define a clean type.
export type FullGeneratedPrompt = GeneratedPromptWithRelations & {
    imageType: { name: string };
    style: { name: string };
}

export default async function ViewPromptsPage() {
  const prompts = await getGeneratedPrompts() as FullGeneratedPrompt[];

  return (
    <>
        <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Prompts Guardados
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
                Explora, busca y gestiona todos los prompts de IA generados para la creación de imágenes.
            </p>
        </header>
        <PromptClient initialPrompts={prompts} />
    </>
  );
}
