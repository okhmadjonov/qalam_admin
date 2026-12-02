import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Download, Save } from "lucide-react";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";

import { getErrorMessage } from "@/api/errors";
import {
  Button,
  ButtonLink,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  FileDropzone,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Switch,
  Tabs,
  Textarea,
  useToast,
} from "@/components/ui";
import { AuthorsSelect } from "@/features/authors/AuthorsSelect";
import { useCategories } from "@/features/categories/hooks";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import { useUnsavedChangesGuard } from "@/features/forms/useUnsavedChangesGuard";
import formStyles from "@/features/publications/PublicationForm.module.scss";
import {
  useCreatePublication,
  useDownloadPublication,
  usePublication,
  useUpdatePublication,
} from "@/features/publications/hooks";
import {
  EMPTY_PUBLICATION,
  PUBLICATION_FIELDS,
  makePublicationSchema,
  toFormValues,
  toPayload,
  type PublicationFormValues,
} from "@/features/publications/schema";
import type { PublicationType } from "@/types/api";
import {
  DOCUMENT_EXTENSIONS,
  IMAGE_EXTENSIONS,
  LANGUAGE_LABELS,
  MAX_IMAGE_MB,
  MAX_UPLOAD_MB,
  PUBLICATION_TYPE_LABELS,
} from "@/utils/constants";
import { formatDateTime, formatFileSize, formatNumber } from "@/utils/format";

const LANGUAGE_OPTIONS = Object.entries(LANGUAGE_LABELS).map(([value, label]) => ({ value, label }));
const TYPE_ITEMS = (Object.keys(PUBLICATION_TYPE_LABELS) as PublicationType[]).map((value) => ({
  value,
  label: PUBLICATION_TYPE_LABELS[value],
}));

function parseId(raw: string | undefined): number | null {
  if (!raw) return null;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export default function PublicationFormPage() {
  const params = useParams();
  const id = parseId(params.id);
  const isEdit = params.id !== undefined;

  const detailQuery = usePublication(id);

  if (isEdit && id === null) {
    return <ErrorState message="Nashr manzili noto'g'ri." />;
  }
  if (isEdit && detailQuery.isLoading) return <PageLoader />;
  if (isEdit && detailQuery.isError) {
    return <ErrorState message={getErrorMessage(detailQuery.error)} onRetry={() => void detailQuery.refetch()} />;
  }

  return <PublicationForm key={id ?? "new"} id={id} initial={detailQuery.data ? toFormValues(detailQuery.data) : EMPTY_PUBLICATION} detail={detailQuery.data} />;
}

interface PublicationFormProps {
  id: number | null;
  initial: PublicationFormValues;
  detail?: ReturnType<typeof usePublication>["data"];
}

function PublicationForm({ id, initial, detail }: PublicationFormProps) {
  const isEdit = id !== null;
  const navigate = useNavigate();
  const toast = useToast();

  const schema = useMemo(() => makePublicationSchema(isEdit), [isEdit]);
  // forma faqat ma'lumot yuklangandan keyin chiziladi, shuning uchun defaultValues bir marta beriladi
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });

  const guard = useUnsavedChangesGuard(isDirty && !isSubmitting);

  const { data: categories = [] } = useCategories();
  const createMutation = useCreatePublication();
  const updateMutation = useUpdatePublication(id ?? 0);
  const downloadMutation = useDownloadPublication();

  const onSubmit = handleSubmit(async (values) => {
    const payload = toPayload(values);
    try {
      if (isEdit) {
        await updateMutation.mutateAsync(payload);
        toast.success("Nashr saqlandi");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Nashr qo'shildi");
      }
      guard.allowNavigation();
      navigate("/publications");
    } catch (error) {
      const message = applyServerErrors(error, setError, PUBLICATION_FIELDS);
      if (message) toast.error(message);
    }
  });

  const categoryOptions = categories.map((c) => ({ value: String(c.id), label: c.name }));

  return (
    <form onSubmit={onSubmit} noValidate>
      {guard.dialog}

      <PageHeader
        eyebrow={
          <ButtonLink to="/publications" variant="ghost" size="sm" icon={<ArrowLeft />} className={formStyles.back}>
            Nashrlar
          </ButtonLink>
        }
        title={isEdit ? "Nashrni tahrirlash" : "Yangi nashr"}
        description={isEdit ? detail?.title : "Kitob, maqola yoki jurnal qo'shing"}
        actions={
          <>
            {isEdit && detail && (
              <Button
                variant="secondary"
                icon={<Download />}
                loading={downloadMutation.isPending}
                onClick={() =>
                  downloadMutation.mutate(
                    { id: detail.id, name: `${detail.title}.${detail.file_format}` },
                    { onError: (err) => toast.error(getErrorMessage(err)) },
                  )
                }
              >
                Faylni yuklab olish
              </Button>
            )}
            <Button type="submit" icon={<Save />} loading={isSubmitting}>
              Saqlash
            </Button>
          </>
        }
      />

      <div className={formStyles.layout}>
        <div className={formStyles.main}>
          <Card>
            <CardHeader title="Asosiy ma'lumotlar" />
            <CardBody className={formStyles.stack}>
              <div className={formStyles.typeField}>
                <span className={formStyles.label}>Turi</span>
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Tabs label="Nashr turi" items={TYPE_ITEMS} value={field.value} onChange={field.onChange} />
                  )}
                />
              </div>

              <Input label="Sarlavha" required error={errors.title?.message} maxLength={255} {...register("title")} />

              <Textarea
                label="Tavsif"
                rows={6}
                hint="Detail sahifada ko'rinadi"
                error={errors.description?.message}
                {...register("description")}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Fayllar" description="Asosiy fayl himoyalangan joyda saqlanadi va faqat ruxsat bilan yuklab olinadi" />
            <CardBody className={formStyles.stack}>
              <Controller
                control={control}
                name="file"
                render={({ field, fieldState }) => (
                  <FileDropzone
                    label="Nashr fayli"
                    kind="document"
                    required={!isEdit}
                    value={field.value}
                    onChange={field.onChange}
                    extensions={DOCUMENT_EXTENSIONS}
                    maxSizeMb={MAX_UPLOAD_MB}
                    error={fieldState.error?.message}
                    currentFileLabel={
                      detail ? `${detail.file_format.toUpperCase()} · ${formatFileSize(detail.file_size)}` : undefined
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="cover"
                render={({ field, fieldState }) => (
                  <FileDropzone
                    label="Muqova rasmi"
                    kind="image"
                    value={field.value}
                    onChange={field.onChange}
                    extensions={IMAGE_EXTENSIONS}
                    maxSizeMb={MAX_IMAGE_MB}
                    error={fieldState.error?.message}
                    currentImageUrl={detail?.cover}
                  />
                )}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Nashr ma'lumotlari" />
            <CardBody className={formStyles.grid}>
              <Select label="Til" options={LANGUAGE_OPTIONS} error={errors.language?.message} {...register("language")} />
              <Input label="Nashriyot" error={errors.publisher?.message} maxLength={255} {...register("publisher")} />
              <Input
                label="Nashr yili"
                inputMode="numeric"
                placeholder="Masalan, 2024"
                error={errors.published_year?.message}
                maxLength={4}
                {...register("published_year")}
              />
              <Input
                label="Sahifalar soni"
                inputMode="numeric"
                error={errors.pages?.message}
                maxLength={6}
                {...register("pages")}
              />
            </CardBody>
          </Card>
        </div>

        <aside className={formStyles.side}>
          <Card>
            <CardHeader title="Holat" />
            <CardBody>
              <Switch
                label="Saytda ko'rsatish"
                description="O'chirilsa, nashr qoralama bo'lib qoladi"
                {...register("is_published")}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Bog'lanishlar" />
            <CardBody className={formStyles.stack}>
              <Controller
                control={control}
                name="authors"
                render={({ field, fieldState }) => (
                  <AuthorsSelect
                    label="Mualliflar"
                    value={field.value}
                    onChange={field.onChange}
                    error={fieldState.error?.message}
                  />
                )}
              />
              {/* Controller: kategoriyalar keyinroq yuklansa ham tanlangan qiymat to'g'ri ko'rinadi */}
              <Controller
                control={control}
                name="category"
                render={({ field, fieldState }) => (
                  <Select
                    label="Kategoriya"
                    placeholder="Tanlanmagan"
                    options={categoryOptions}
                    error={fieldState.error?.message}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </CardBody>
          </Card>

          {detail && (
            <Card>
              <CardHeader title="Statistika" />
              <CardBody>
                <dl className={formStyles.meta}>
                  <div>
                    <dt>Ko'rishlar</dt>
                    <dd>{formatNumber(detail.views_count)}</dd>
                  </div>
                  <div>
                    <dt>Yuklab olishlar</dt>
                    <dd>{formatNumber(detail.downloads_count)}</dd>
                  </div>
                  <div>
                    <dt>Qo'shilgan</dt>
                    <dd>{formatDateTime(detail.created_at)}</dd>
                  </div>
                  <div>
                    <dt>O'zgartirilgan</dt>
                    <dd>{formatDateTime(detail.updated_at)}</dd>
                  </div>
                </dl>
              </CardBody>
            </Card>
          )}
        </aside>
      </div>
    </form>
  );
}
