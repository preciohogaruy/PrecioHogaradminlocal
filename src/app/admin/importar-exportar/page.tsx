
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Download, Upload, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ImportExportPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/export', { method: 'POST' });
      if (!response.ok) {
        throw new Error('La respuesta del servidor no fue exitosa');
      }
      const result = await response.json();
      if (result.success) {
        toast.success('Exportación completada', {
          description: 'Los datos se han guardado en la carpeta prisma/data.',
        });
      } else {
        throw new Error(result.error || 'Ocurrió un error desconocido');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error('Error en la exportación', {
        description: errorMessage,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (!confirm('¿Estás seguro de que quieres importar los datos? Esta acción borrará todos los datos actuales de la base de datos.')) {
        return;
    }
    
    setIsImporting(true);
    try {
      const response = await fetch('/api/import', { method: 'POST' });
      if (!response.ok) {
        throw new Error('La respuesta del servidor no fue exitosa');
      }
      const result = await response.json();
      if (result.success) {
        toast.success('Importación completada', {
          description: 'La base de datos ha sido actualizada desde los archivos en prisma/data.',
        });
      } else {
        throw new Error(result.error || 'Ocurrió un error desconocido');
      }
    } catch (error) {
       const errorMessage = error instanceof Error ? error.message : String(error);
       toast.error('Error en la importación', {
        description: errorMessage,
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Exportar Datos</CardTitle>
          <CardDescription>
            Crea una copia de seguridad de todos los datos de tu base de datos (productos, categorías, usuarios, etc.) en archivos JSON. Los archivos se guardarán en la carpeta `prisma/data` de tu proyecto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExport} disabled={isExporting || isImporting} className="w-full">
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            {isExporting ? 'Exportando...' : 'Iniciar Exportación'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Importar Datos</CardTitle>
          <CardDescription>
            Restaura la base de datos a partir de los archivos JSON ubicados en `prisma/data`. <strong className="font-semibold">Advertencia:</strong> esta acción borrará permanentemente todos los datos actuales en la base de datos antes de importar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleImport} disabled={isImporting || isExporting} variant="destructive" className="w-full">
             {isImporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {isImporting ? 'Importando...' : 'Iniciar Importación'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
