
'use server';

import prisma from '@/lib/db';
import type { ImagePromptStyle } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export async function createStyle(formData: FormData) {
    const name = formData.get('name') as string;
    const styleJson = formData.get('styleJson') as string;
    const imageTypeIdsRaw = formData.get('imageTypeIds') as string | null;
    const imageTypeIds: number[] = imageTypeIdsRaw ? JSON.parse(imageTypeIdsRaw) : [];

    if (!name || !styleJson) {
        return { success: false, error: 'El nombre y el contenido JSON son requeridos.' };
    }

    if (!imageTypeIds || imageTypeIds.length === 0) {
        return { success: false, error: 'Debe seleccionar al menos un tipo de imagen.' };
    }
    
    try {
        await prisma.imagePromptStyle.create({
            data: {
                name,
                styleJson,
                imageTypes: {
                    create: imageTypeIds.map(typeId => ({
                        imageType: {
                            connect: {
                                id: typeId,
                            },
                        },
                    })),
                },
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

export async function getImagePromptStyles(): Promise<ImagePromptStyle[]> {
    try {
        const styles = await prisma.imagePromptStyle.findMany({
            orderBy: {
                name: 'asc'
            }
        });
        return styles;
    } catch (error) {
        console.error("Error fetching image prompt styles:", error);
        return [];
    }
}

export async function getStylesByImageType(imageTypeId: number): Promise<ImagePromptStyle[]> {
    try {
        const styles = await prisma.imagePromptStyle.findMany({
            where: {
                imageTypes: {
                    some: {
                        imageTypeId: imageTypeId
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });
        return styles;
    } catch (error) {
        console.error("Error fetching styles by image type:", error);
        return [];
    }
}
