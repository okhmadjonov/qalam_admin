import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button, FileDropzone, Input, Modal, Textarea, useToast } from "@/components/ui";
import listStyles from "@/features/lists/List.module.scss";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import type { Author } from "@/types/api";
import { IMAGE_EXTENSIONS, MAX_IMAGE_MB } from "@/utils/constants";
import { validateFile } from "@/utils/file";

import { useSaveAuthor } from "./hooks";

const schema = z.object({
  full_name: z.string().trim().min(2, "Kamida 2 ta belgi").max(255, "Juda uzun"),
  bio: z.string().trim().max(5000, "Biografiya juda uzun"),
  photo: z
    .instanceof(File)
    .nullable()
    .superRefine((file, ctx) => {
      const problem = file ? validateFile(file, IMAGE_EXTENSIONS, MAX_IMAGE_MB) : null;
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    }),
});

type AuthorFormValues = z.infer<typeof schema>;
const FIELDS = ["full_name", "bio", "photo"] as const;

interface AuthorFormModalProps {
  open: boolean;
  author: Author | null;
  onClose: () => void;
}

export function AuthorFormModal({ open, author, onClose }: AuthorFormModalProps) {
  if (!open) return null;
  // key: har ochilganda forma toza holatda boshlanadi
  return <AuthorForm key={author?.id ?? "new"} author={author} onClose={onClose} />;
}

function AuthorForm({ author, onClose }: { author: Author | null; onClose: () => void }) {
  const toast = useToast();
  const saveMutation = useSaveAuthor();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AuthorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: author?.full_name ?? "", bio: author?.bio ?? "", photo: null },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveMutation.mutateAsync({ id: author?.id, payload: values });
      toast.success(author ? "Muallif saqlandi" : "Muallif qo'shildi");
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
      title={author ? "Muallifni tahrirlash" : "Yangi muallif"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Bekor qilish
          </Button>
          <Button type="submit" form="author-form" loading={isSubmitting}>
            Saqlash
          </Button>
        </>
      }
    >
      <form id="author-form" className={listStyles.formStack} onSubmit={onSubmit} noValidate>
        <Input label="F.I.Sh." required error={errors.full_name?.message} maxLength={255} {...register("full_name")} />
        <Textarea label="Biografiya" rows={5} error={errors.bio?.message} {...register("bio")} />
        <Controller
          control={control}
          name="photo"
          render={({ field, fieldState }) => (
            <FileDropzone
              label="Rasm"
              kind="image"
              value={field.value}
              onChange={field.onChange}
              extensions={IMAGE_EXTENSIONS}
              maxSizeMb={MAX_IMAGE_MB}
              error={fieldState.error?.message}
              currentImageUrl={author?.photo}
            />
          )}
        />
      </form>
    </Modal>
  );
}
