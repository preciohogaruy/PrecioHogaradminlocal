
import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export async function POST() {
  try {
    console.log('Attempting to run prisma db seed...');
    const { stdout, stderr } = await execPromise('npx prisma db seed');
    
    console.log('Prisma seed stdout:', stdout);
    if (stderr) {
      console.error('Prisma seed stderr:', stderr);
      // Don't throw for warnings, Prisma often outputs warnings to stderr
      if (stderr.toLowerCase().includes('error')) {
        throw new Error(stderr);
      }
    }

    return NextResponse.json({ success: true, message: 'Importación completada exitosamente.' });
  } catch (error) {
    console.error('Error executing prisma db seed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido durante la importación.';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
