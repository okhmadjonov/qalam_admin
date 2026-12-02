import clsx from "clsx";
import { Plus, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { getErrorMessage } from "@/api/errors";
import { Spinner, useToast } from "@/components/ui";
import type { AuthorShort } from "@/types/api";
import { useDebouncedValue } from "@/utils/useDebouncedValue";

import { useAuthors, useSaveAuthor } from "./hooks";
import styles from "./AuthorsSelect.module.scss";

interface AuthorsSelectProps {
  label: string;
  value: AuthorShort[];
  onChange: (value: AuthorShort[]) => void;
  error?: string;
}

/** Qidiriladigan, bir nechta muallif tanlanadigan maydon. Topilmasa, shu yerning o'zida yangisini qo'shish mumkin */
export function AuthorsSelect({ label, value, onChange, error }: AuthorsSelectProps) {
  const toast = useToast();
  const inputId = useId();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const debounced = useDebouncedValue(query.trim(), 300);

  const { data, isFetching } = useAuthors({ search: debounced, page_size: 20 }, open);
  const createAuthor = useSaveAuthor();

  const selectedIds = new Set(value.map((author) => author.id));
  const options = (data?.results ?? []).filter((author) => !selectedIds.has(author.id));
  const trimmed = query.trim();
  const exactExists = (data?.results ?? []).some((a) => a.full_name.toLowerCase() === trimmed.toLowerCase());
  const canCreate = trimmed.length >= 2 && !exactExists && !isFetching;
  const totalOptions = options.length + (canCreate ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [open]);

  const add = (author: AuthorShort) => {
    onChange([...value, { id: author.id, full_name: author.full_name }]);
    setQuery("");
    setHighlight(0);
  };

  const remove = (id: number) => onChange(value.filter((author) => author.id !== id));

  const create = () => {
    createAuthor.mutate(
      { payload: { full_name: trimmed, bio: "" } },
      {
        onSuccess: (author) => {
          add(author);
          toast.success(`"${author.full_name}" muallifi qo'shildi`);
        },
        onError: (err) => toast.error(getErrorMessage(err)),
      },
    );
  };

  const selectHighlighted = () => {
    if (highlight < options.length) {
      const option = options[highlight];
      if (option) add(option);
    } else if (canCreate) {
      create();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, Math.max(totalOptions - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (event.key === "Enter") {
      if (open && totalOptions > 0) {
        event.preventDefault();
        selectHighlighted();
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Backspace" && query === "" && value.length > 0) {
      remove(value[value.length - 1].id);
    }
  };

  return (
    <div className={styles.field} ref={rootRef}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>

      <div className={clsx(styles.control, error && styles.invalid)} onClick={() => setOpen(true)}>
        {value.map((author) => (
          <span key={author.id} className={styles.chip}>
            {author.full_name}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                remove(author.id);
              }}
              aria-label={`${author.full_name}ni olib tashlash`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={inputId}
          className={styles.input}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? "Muallifni qidiring..." : ""}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          maxLength={255}
        />
        {(isFetching || createAuthor.isPending) && <Spinner size={14} className={styles.spinner} />}
      </div>

      {open && (
        <ul id={listId} role="listbox" className={styles.menu}>
          {options.map((author, index) => (
            <li
              key={author.id}
              role="option"
              aria-selected={index === highlight}
              className={clsx(styles.option, index === highlight && styles.highlighted)}
              onMouseEnter={() => setHighlight(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => add(author)}
            >
              {author.full_name}
            </li>
          ))}
          {canCreate && (
            <li
              role="option"
              aria-selected={highlight === options.length}
              className={clsx(styles.option, styles.create, highlight === options.length && styles.highlighted)}
              onMouseEnter={() => setHighlight(options.length)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={create}
            >
              <Plus size={14} /> "{trimmed}" muallifini qo'shish
            </li>
          )}
          {!canCreate && options.length === 0 && (
            <li className={styles.empty}>{isFetching ? "Qidirilmoqda..." : "Muallif topilmadi"}</li>
          )}
        </ul>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
