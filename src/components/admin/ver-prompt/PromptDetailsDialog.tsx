
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Copy, Check, ImageIcon, Sparkles, Milestone } from 'lucide-react';
import type { FullGeneratedPrompt } from '@/app/admin/ver-prompt/page';
import { toast } from 'sonner';

interface PromptDetailsDialogProps {
  prompt: FullGeneratedPrompt;
  children: React.ReactNode;
}

export function PromptDetailsDialog({ prompt, children }: PromptDetailsDialogProps) {
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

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
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{prompt.name}</DialogTitle>
          <DialogDescription>
            Detalles del prompt generado el {new Date(prompt.createdAt).toLocaleDateString()}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
            <div className="space-y-2">
                <h4 className="font-semibold text-foreground flex items-center gap-2">
                    <Milestone className="w-5 h-5 text-primary"/>
                    Descripción Original
                </h4>
                <p className="text-sm text-muted-foreground p-4 bg-muted rounded-md">{prompt.userDescription}</p>
            </div>
            <div className="space-y-2">
                <h4 className="font-semibold text-foreground flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-blue-500"/>
                    Prompt para Gemini (Nano Banana)
                </h4>
                <div className="relative">
                    <Textarea readOnly value={prompt.geminiPrompt} className="h-28 font-mono text-xs"/>
                    <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2"
                        onClick={() => handleCopy('Gemini', prompt.geminiPrompt)}
                    >
                        {copiedStates['Gemini'] ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                </div>
            </div>
            <div className="space-y-2">
                <h4 className="font-semibold text-foreground flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-orange-500"/>
                    Prompt para Whisk de Google
                </h4>
                 <div className="relative">
                    <Textarea readOnly value={prompt.whiskPrompt} className="h-36 font-mono text-xs"/>
                     <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2"
                        onClick={() => handleCopy('Whisk', prompt.whiskPrompt)}
                    >
                        {copiedStates['Whisk'] ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
