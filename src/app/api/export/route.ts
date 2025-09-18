
import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export async function POST() {
  try {
    console.log('Attempting to run data export script...');
    const { stdout, stderr } = await execPromise('npm run db:pull');
    
    console.log('Export script stdout:', stdout);
    if (stderr) {
        console.error('Export script stderr:', stderr);
        throw new Error(stderr);
    }

    return NextResponse.json({ success: true, message: 'Exportación completada exitosamente.' });
  } catch (error) {
    console.error('Error executing data export script:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido durante la exportación.';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
