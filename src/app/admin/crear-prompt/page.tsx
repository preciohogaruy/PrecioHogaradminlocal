
import { PromptGeneratorForm } from '@/components/admin/crear-prompt/PromptGeneratorForm';
import { getImagePromptStyles } from '@/app/actions/styles';

export default async function CreatePromptPage() {
  const styles = await getImagePromptStyles();
  
  return (
    <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Generador de Prompts con IA
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Crea prompts optimizados para generar imágenes consistentes con la identidad visual de tu marca, basándote en perfiles de estilo predefinidos.
            </p>
        </header>
        <PromptGeneratorForm initialStyles={styles} />
    </div>
  );
}
