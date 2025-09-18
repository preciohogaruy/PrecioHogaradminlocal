
'use server';

import prisma from '@/lib/db';
import type { ImageType } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';


export async function getImageTypes(): Promise<ImageType[]> {
  try {
    const imageTypes = await prisma.imageType.findMany({
      orderBy: {
        name: 'asc',
      },
    });
    return imageTypes;
  } catch (error) {
    console.error('Error fetching image types:', error);
    return [];
  }
}

export async function createImageType(name: string): Promise<{ success: boolean; error: string | null; imageType?: ImageType }> {
    if (!name) {
        return { success: false, error: 'El nombre es requerido.' };
    }

    try {
        const imageType = await prisma.imageType.create({
            data: {
                name,
            },
        });
        
        revalidatePath('/admin/crear-estilos');

        return { success: true, error: null, imageType };

    } catch (error) {
        console.error('Error creating image type:', error);
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === 'P2002' && (error.meta?.target as string[])?.includes('name')) {
            return {
              success: false,
              error: `Ya existe un tipo de imagen con el nombre '${name}'.`
            };
          }
        }
        return {
            success: false,
            error: 'No se pudo crear el tipo de imagen. Por favor, inténtelo de nuevo más tarde.'
        };
    }
}
