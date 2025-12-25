'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Category } from '@/lib/types';
import { defaultCategories } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trash, PlusCircle } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';


const categoriesSchema = z.object({
  categories: z.array(z.object({
    name: z.string().min(1, 'Category name cannot be empty.'),
  })),
  newCategory: z.string().optional(),
});

type CategoriesFormValues = z.infer<typeof categoriesSchema>;


export default function CategoriesTab() {
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  const form = useForm<CategoriesFormValues>({
    resolver: zodResolver(categoriesSchema),
    defaultValues: {
        categories: categories.map(name => ({name})),
        newCategory: '',
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "categories"
  });

  const loadCategories = useCallback(() => {
    try {
      const storedCategories = localStorage.getItem('zypsomart-categories');
      if (storedCategories) {
        const parsed: Category[] = JSON.parse(storedCategories);
        setCategories(parsed);
        form.reset({ categories: parsed.map(name => ({name})) });
      } else {
        setCategories(defaultCategories);
        form.reset({ categories: defaultCategories.map(name => ({name})) });
      }
    } catch (e) {
      console.error('Failed to load categories', e);
      setCategories(defaultCategories);
      form.reset({ categories: defaultCategories.map(name => ({name})) });
    }
  }, [form]);

  useEffect(() => {
    setIsMounted(true);
    loadCategories();
  }, [loadCategories]);


  const saveCategories = (updatedCategories: Category[]) => {
    localStorage.setItem('zypsomart-categories', JSON.stringify(updatedCategories));
    setCategories(updatedCategories);
    form.reset({ categories: updatedCategories.map(name => ({name})) });
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'zypsomart-categories',
        newValue: JSON.stringify(updatedCategories)
    }));
  };

  const handleAddCategory = () => {
    const newCategoryValue = form.getValues('newCategory')?.trim();
    if (newCategoryValue && !categories.includes(newCategoryValue)) {
      const newCategories = [...categories, newCategoryValue];
      saveCategories(newCategories);
      form.setValue('newCategory', '');
      toast({ title: 'Category added.' });
    } else if (categories.includes(newCategoryValue!)) {
      toast({ title: 'Category already exists.', variant: 'destructive' });
    }
  };

  const handleRemoveCategory = (index: number) => {
    const newCategories = categories.filter((_, i) => i !== index);
    saveCategories(newCategories);
    remove(index);
    toast({ title: 'Category removed.' });
  };
  
  if(!isMounted) return <div>Loading categories...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Categories</CardTitle>
        <CardDescription>Add or remove product categories.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6 max-w-md">
            <div className="flex gap-2">
                <Input
                    {...form.register('newCategory')}
                    placeholder="Enter new category name"
                />
                <Button onClick={handleAddCategory}>
                    <PlusCircle className="mr-2 h-4 w-4"/>
                    Add Category
                </Button>
            </div>
             {form.formState.errors.newCategory && <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.newCategory.message}</p>}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category Name</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <TableRow key={field.id}>
                <TableCell>
                  <Input {...form.register(`categories.${index}.name`)} readOnly className="border-none bg-transparent"/>
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={defaultCategories.includes(categories[index])}>
                        <Trash className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete the category "{categories[index]}". This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleRemoveCategory(index)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
