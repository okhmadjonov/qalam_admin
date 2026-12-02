import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button, Input, Modal, Textarea, useToast } from "@/components/ui";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import listStyles from "@/features/lists/List.module.scss";
import type { Category } from "@/types/api";

import { useSaveCategory } from "./hooks";

const schema = z.object({
  name: z.string().trim().min(2, "Kamida 2 ta belgi").max(100, "Juda uzun"),
  description: z.string().trim().max(2000, "Tavsif juda uzun"),
});

type CategoryFormValues = z.infer<typeof schema>;
const FIELDS = ["name", "description"] as const;

interface CategoryFormModalProps {
  open: boolean;
  category: Category | null;
  onClose: () => void;
}

export function CategoryFormModal({ open, category, onClose }: CategoryFormModalProps) {
  if (!open) return null;
  return <CategoryForm key={category?.id ?? "new"} category={category} onClose={onClose} />;
}

function CategoryForm({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const toast = useToast();
  const saveMutation = useSaveCategory();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "", description: category?.description ?? "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveMutation.mutateAsync({ id: category?.id, payload: values });
      toast.success(category ? "Kategoriya saqlandi" : "Kategoriya qo'shildi");
      onClose();
    } catch (error) {
      const message = applyServerErrors(error, setError, FIELDS);
      if (message) toast.error(message);
    }
  });

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={isSubmitting}
      size="sm"
      title={category ? "Kategoriyani tahrirlash" : "Yangi kategoriya"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Bekor qilish
          </Button>
          <Button type="submit" form="category-form" loading={isSubmitting}>
            Saqlash
          </Button>
        </>
      }
    >
      <form id="category-form" className={listStyles.formStack} onSubmit={onSubmit} noValidate>
        <Input label="Nomi" required error={errors.name?.message} maxLength={100} {...register("name")} />
        <Textarea label="Tavsif" rows={4} error={errors.description?.message} {...register("description")} />
      </form>
    </Modal>
  );
}
