'use client';

import type { Category } from "@prisma/client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CategoryTable } from "./CategoryTable";
import { deleteCategory } from "@/app/actions/categories";

interface CategoryClientProps {
  initialCategories: Category[];
}

export function CategoryClient({ initialCategories }: CategoryClientProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const openEditPage = (categoryId: number) => {
    router.push(`/admin/categorias/editar/${categoryId}`);
  }

  const handleDeleteCategory = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta categoría?')) {
      const previousCategories = categories;
      setCategories(prev => prev.filter(c => c.id !== parseInt(id)));

      startTransition(async () => {
        const result = await deleteCategory(id);
        if (result?.error) {
          setCategories(previousCategories);
          toast.error(result.error);
        } else {
          toast.success('Categoría eliminada exitosamente');
        }
      });
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Categorías</h2>
            <Link href="/admin/categorias/nueva">
                <Button
                className="bg-primary text-primary-foreground"
                >
                <Plus className="w-4 h-4 mr-2" />
                Crear Categoría
                </Button>
            </Link>
        </div>
      </div>
      <CategoryTable
        categories={categories}
        openEditPage={openEditPage}
        deleteCategory={handleDeleteCategory}
      />
    </>
  );
}
