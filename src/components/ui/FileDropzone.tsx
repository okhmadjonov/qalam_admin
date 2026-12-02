import clsx from "clsx";
import { FileText, ImageIcon, Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";

import { formatFileSize } from "@/utils/format";
import { validateFile } from "@/utils/file";
import { getSafeUrl } from "@/utils/url";

import styles from "./FileDropzone.module.scss";

interface FileDropzoneProps {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  extensions: readonly string[];
  maxSizeMb: number;
  kind: "image" | "document";
  error?: string;
  required?: boolean;
  /** Tahrirlashda: serverdagi mavjud fayl haqida ma'lumot */
  currentImageUrl?: string | null;
  currentFileLabel?: string;
}

export function FileDropzone({
  label,
  value,
  onChange,
  extensions,
  maxSizeMb,
  kind,
  error,
  required,
  currentImageUrl,
  currentFileLabel,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // tanlangan rasm uchun vaqtinchalik ko'rish manzili (blob: URL)
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const previewRef = useRef<string | null>(null);

  // komponent yopilganda blob URL xotiradan o'chiriladi
  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const accept = extensions.map((ext) => `.${ext}`).join(",");
  // forma tozalansa (value = null) eski ko'rinish avtomatik yashirinadi
  const previewUrl = preview && preview.file === value ? preview.url : null;
  const shownImage = previewUrl ?? getSafeUrl(currentImageUrl);
  const shownError = localError ?? error;

  const pick = (file: File | undefined) => {
    if (!file) return;
    const problem = validateFile(file, extensions, maxSizeMb);
    setLocalError(problem);
    if (problem) return;

    if (kind === "image") {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const url = URL.createObjectURL(file);
      previewRef.current = url;
      setPreview({ file, url });
    }
    onChange(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    pick(event.dataTransfer.files[0]);
  };

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>

      <div
        className={clsx(styles.zone, dragging && styles.dragging, shownError && styles.invalid)}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {kind === "image" && shownImage ? (
          <img className={styles.preview} src={shownImage} alt="" />
        ) : (
          <span className={styles.iconBox}>{kind === "image" ? <ImageIcon /> : <FileText />}</span>
        )}

        <div className={styles.text}>
          {value ? (
            <>
              <p className={styles.fileName}>{value.name}</p>
              <p className={styles.meta}>{formatFileSize(value.size)} · yangi fayl</p>
            </>
          ) : currentFileLabel ? (
            <>
              <p className={styles.fileName}>Joriy fayl</p>
              <p className={styles.meta}>{currentFileLabel}</p>
            </>
          ) : (
            <>
              <p className={styles.fileName}>Faylni shu yerga tashlang yoki tanlang</p>
              <p className={styles.meta}>
                {extensions.join(", ").toUpperCase()} · {maxSizeMb} MB gacha
              </p>
            </>
          )}
        </div>

        <div className={styles.buttons}>
          {value && (
            <button
              type="button"
              className={styles.remove}
              onClick={() => {
                onChange(null);
                setLocalError(null);
              }}
              aria-label="Tanlangan faylni olib tashlash"
            >
              <X size={16} />
            </button>
          )}
          <button type="button" className={styles.pick} onClick={() => inputRef.current?.click()}>
            <Upload size={15} />
            {value || currentFileLabel || shownImage ? "Almashtirish" : "Tanlash"}
          </button>
        </div>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className={styles.input}
          aria-invalid={shownError ? true : undefined}
          onChange={(event) => {
            pick(event.target.files?.[0]);
            event.target.value = ""; // bir xil faylni qayta tanlash mumkin bo'lishi uchun
          }}
        />
      </div>

      {shownError && (
        <p className={styles.error} role="alert">
          {shownError}
        </p>
      )}
    </div>
  );
}
