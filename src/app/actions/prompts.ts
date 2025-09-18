
'use server';

import prisma from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { Prisma, type GeneratedPrompt } from '@prisma/client';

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
        
        revalidatePath('/admin/ver-prompt');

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


export async function getGeneratedPrompts(): Promise<GeneratedPrompt[]> {
    try {
        const prompts = await prisma.generatedPrompt.findMany({
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                imageType: true,
                style: true,
            }
        });
        return prompts;
    } catch (error) {
        console.error("Error fetching generated prompts:", error);
        return [];
    }
}

export async function deleteGeneratedPrompt(id: number): Promise<{ success: boolean; error: string | null }> {
    try {
        await prisma.generatedPrompt.delete({
            where: { id },
        });
        revalidatePath('/admin/ver-prompt');
        return { success: true, error: null };
    } catch (error) {
        console.error('Error deleting prompt:', error);
        return { success: false, error: 'No se pudo eliminar el prompt.' };
    }
}
