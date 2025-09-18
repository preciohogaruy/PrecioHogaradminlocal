
import { Button } from '@/components/ui/button';
import { Trash2, View, Package } from 'lucide-react';
import { PromptDetailsDialog } from './PromptDetailsDialog';
import type { FullGeneratedPrompt } from '@/app/admin/ver-prompt/page';

interface PromptTableProps {
  prompts: FullGeneratedPrompt[];
  deletePrompt: (id: number) => void;
  isPending: boolean;
}

export function PromptTable({ prompts, deletePrompt, isPending }: PromptTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción del Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo/Estilo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {prompts.map((prompt) => (
              <tr key={prompt.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{prompt.name}</div>
                </td>
                <td className="px-6 py-4 max-w-sm">
                  <p className="text-sm text-gray-600 truncate">{prompt.userDescription}</p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{prompt.imageType.name}</div>
                    <div className="text-xs text-gray-500">{prompt.style.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(prompt.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <PromptDetailsDialog prompt={prompt}>
                        <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-700">
                            <View className="w-4 h-4" />
                        </Button>
                    </PromptDetailsDialog>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deletePrompt(prompt.id)}
                      disabled={isPending}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {prompts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">No se encontraron prompts</h3>
          <p className="text-gray-500">Intenta ajustar la búsqueda o guarda nuevos prompts.</p>
        </div>
      )}
    </div>
  );
}
