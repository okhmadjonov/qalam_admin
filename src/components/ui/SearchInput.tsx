import clsx from "clsx";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useDebouncedValue } from "@/utils/useDebouncedValue";

import styles from "./SearchInput.module.scss";

interface DebouncedSearchProps {
  /** URL'dagi joriy qiymat */
  value: string;
  /** Foydalanuvchi yozishni to'xtatgandan keyin chaqiriladi */
  onCommit: (value: string) => void;
  placeholder?: string;
  className?: string;
  delay?: number;
}

/** Har bir harfda emas, yozish to'xtagandan keyin qidiradi */
export function DebouncedSearch({ value, onCommit, placeholder, className, delay = 400 }: DebouncedSearchProps) {
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const debounced = useDebouncedValue(text, delay);

  // URL tashqaridan o'zgarsa (masalan, "Tozalash" bosilsa), input matnini ham yangilaymiz
  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== text.trim()) setText(value);
  }
  const latest = useRef({ value, onCommit });

  useEffect(() => {
    latest.current = { value, onCommit };
  });

  useEffect(() => {
    const trimmed = debounced.trim();
    if (trimmed !== latest.current.value) latest.current.onCommit(trimmed);
  }, [debounced]);

  return <SearchInput value={text} onChange={setText} placeholder={placeholder} className={className} />;
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder = "Qidirish...", className }: SearchInputProps) {
  return (
    <div className={clsx(styles.wrap, className)}>
      <Search className={styles.icon} size={16} aria-hidden="true" />
      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={100}
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange("")} aria-label="Tozalash">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
