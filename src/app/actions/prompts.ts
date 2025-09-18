
'use server';

import prisma from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';

export async function saveGeneratedPrompt(formData: FormData) {
    const data = {
        name: formData.get('name') as string,
        imageTypeId: Number(formData.get('imageTypeId')),
        styleId: Number(formData.get('styleId')),
        userDescription: formData.get('userDescription') as string,
        geminiPrompt: formData.get('geminiPrompt') as string,
        whiskPrompt: formData.get('whiskPrompt') as string,
    };

    if (!data.name || !data.userDescription || !data.geminiPrompt || !data.whiskPrompt || !data.imageTypeId || !data.styleId) {
        return { success: false, error: 'Faltan datos para guardar el prompt.' };
    }

    try {
        await prisma.generatedPrompt.create({
            data: {
                name: data.name,
                imageTypeId: data.imageTypeId,
                styleId: data.styleId,
                userDescription: data.userDescription,
                geminiPrompt: data.geminiPrompt,
                whiskPrompt: data.whiskPrompt,
            },
        });
        
        // Opcional: revalidar una página donde se listen los prompts guardados
        // revalidatePath('/admin/prompts-guardados');

        return { success: true, error: null };
    } catch (error) {
        console.error('Error saving generated prompt:', error);
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2002') {
            return {
              success: false,
              error: `Ya existe un prompt con el nombre '${data.name}'.`
            };
          }
        }
        return {
            success: false,
            error: 'No se pudo guardar el prompt. Por favor, inténtelo de nuevo más tarde.'
        };
    }
}
