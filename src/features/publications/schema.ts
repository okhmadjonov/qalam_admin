import { z } from "zod";

import type { PublicationDetail, PublicationPayload } from "@/types/api";
import { DOCUMENT_EXTENSIONS, IMAGE_EXTENSIONS, MAX_IMAGE_MB, MAX_UPLOAD_MB } from "@/utils/constants";
import { validateFile } from "@/utils/file";

const optionalYear = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1000 && Number(v) <= 2100), {
    message: "1000–2100 oralig'idagi yilni kiriting",
  });

const optionalPositiveInt = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{1,6}$/.test(v) && Number(v) > 0), { message: "Musbat butun son kiriting" });

const fileField = (extensions: readonly string[], maxMb: number) =>
  z
    .instanceof(File)
    .nullable()
    .superRefine((file, ctx) => {
      if (!file) return;
      const problem = validateFile(file, extensions, maxMb);
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    });

export function makePublicationSchema(isEdit: boolean) {
  return z
    .object({
      type: z.enum(["book", "article", "journal"]),
      title: z.string().trim().min(2, "Sarlavha kamida 2 ta belgidan iborat bo'lsin").max(255, "Sarlavha juda uzun"),
      description: z.string().trim().max(10_000, "Tavsif juda uzun"),
      authors: z.array(z.object({ id: z.number(), full_name: z.string() })).max(30, "Mualliflar juda ko'p"),
      category: z.string(),
      language: z.enum(["uz", "ru", "en", "other"]),
      publisher: z.string().trim().max(255, "Nashriyot nomi juda uzun"),
      published_year: optionalYear,
      pages: optionalPositiveInt,
      is_published: z.boolean(),
      cover: fileField(IMAGE_EXTENSIONS, MAX_IMAGE_MB),
      file: fileField(DOCUMENT_EXTENSIONS, MAX_UPLOAD_MB),
    })
    .superRefine((values, ctx) => {
      // yangi nashrda fayl majburiy, tahrirlashda esa eski fayl qoladi
      if (!isEdit && !values.file) {
        ctx.addIssue({ code: "custom", path: ["file"], message: "Nashr faylini yuklang (PDF yoki Word)" });
      }
    });
}

export type PublicationFormValues = z.infer<ReturnType<typeof makePublicationSchema>>;

export const EMPTY_PUBLICATION: PublicationFormValues = {
  type: "book",
  title: "",
  description: "",
  authors: [],
  category: "",
  language: "uz",
  publisher: "",
  published_year: "",
  pages: "",
  is_published: true,
  cover: null,
  file: null,
};

export function toFormValues(detail: PublicationDetail): PublicationFormValues {
  return {
    type: detail.type,
    title: detail.title,
    description: detail.description,
    authors: detail.authors,
    category: detail.category ? String(detail.category.id) : "",
    language: detail.language,
    publisher: detail.publisher,
    published_year: detail.published_year ? String(detail.published_year) : "",
    pages: detail.pages ? String(detail.pages) : "",
    is_published: detail.is_published,
    cover: null,
    file: null,
  };
}

export function toPayload(values: PublicationFormValues): PublicationPayload {
  return {
    type: values.type,
    title: values.title.trim(),
    description: values.description.trim(),
    authors: values.authors.map((author) => author.id),
    category: values.category ? Number(values.category) : null,
    language: values.language,
    publisher: values.publisher.trim(),
    published_year: values.published_year ? Number(values.published_year) : null,
    pages: values.pages ? Number(values.pages) : null,
    is_published: values.is_published,
    cover: values.cover,
    file: values.file,
  };
}

export const PUBLICATION_FIELDS = [
  "type",
  "title",
  "description",
  "authors",
  "category",
  "language",
  "publisher",
  "published_year",
  "pages",
  "is_published",
  "cover",
  "file",
] as const;
