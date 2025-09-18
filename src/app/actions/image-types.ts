
'use server';

import prisma from '@/lib/db';
import type { ImageType } from '@prisma/client';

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
