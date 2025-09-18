
'use server';

import prisma from '@/lib/db';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export async function createStyle(formData: FormData) {
    const name = formData.get('name') as string;
    const styleJson = formData.get('styleJson') as string;

    if (!name || !styleJson) {
        return { success: false, error: 'El nombre y el contenido JSON son requeridos.' };
    }

    try {
        await prisma.imagePromptStyle.create({
            data: {
                name,
                styleJson,
            },
        });
        
        revalidatePath('/admin/crear-estilos');

        return { success: true, error: null };

    } catch (error) {
        console.error('Error creating image prompt style:', error);
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2002' && (error.meta?.target as string[])?.includes('name')) {
            return {
              success: false,
              error: `Ya existe un estilo con el nombre '${name}'.`
            };
          }
        }
        return {
            success: false,
            error: 'No se pudo guardar el estilo. Por favor, inténtelo de nuevo más tarde.'
        };
    }
}
