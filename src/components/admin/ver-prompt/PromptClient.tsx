
'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import type { FullGeneratedPrompt } from '@/app/admin/ver-prompt/page';
import { PromptTable } from './PromptTable';
import { deleteGeneratedPrompt } from '@/app/actions/prompts';

interface PromptClientProps {
  initialPrompts: FullGeneratedPrompt[];
}

export function PromptClient({ initialPrompts }: PromptClientProps) {
  const [prompts, setPrompts] = useState(initialPrompts);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();

  const filteredPrompts = prompts.filter(prompt =>
    prompt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prompt.userDescription.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeletePrompt = (id: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar este prompt? Esta acción no se puede deshacer.')) {
      const previousPrompts = prompts;
      setPrompts(prev => prev.filter(p => p.id !== id));

      startTransition(async () => {
        const result = await deleteGeneratedPrompt(id);
        if (result?.error) {
          setPrompts(previousPrompts);
          toast.error('Error al eliminar', { description: result.error });
        } else {
          toast.success('Prompt eliminado exitosamente');
        }
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Buscar por nombre o descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2"
        />
      </div>
      <PromptTable prompts={filteredPrompts} deletePrompt={handleDeletePrompt} isPending={isPending} />
    </div>
  );
}
