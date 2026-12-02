import clsx from "clsx";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

import styles from "./Field.module.scss";

// ---------- Field: label + kontrol + xato/izoh ----------

interface FieldProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={clsx(styles.field, className)}>
      {label && (
        <label htmlFor={htmlFor} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className={styles.error} role="alert" id={htmlFor ? `${htmlFor}-error` : undefined}>
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint}>{hint}</p>
      ) : null}
    </div>
  );
}

interface ControlProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  fieldClassName?: string;
}

function a11yProps(id: string, error?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;
}

// ---------- Input ----------

interface InputProps extends ControlProps, Omit<ComponentProps<"input">, "size"> {
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export function Input({ label, error, hint, required, fieldClassName, leftIcon, rightSlot, className, id, ...rest }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <Field label={label} htmlFor={inputId} error={error} hint={hint} required={required} className={fieldClassName}>
      <div className={styles.inputWrap}>
        {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}
        <input
          className={clsx(styles.control, leftIcon && styles.withLeft, rightSlot && styles.withRight, className)}
          required={required}
          {...a11yProps(inputId, error)}
          {...rest}
        />
        {rightSlot && <span className={styles.rightSlot}>{rightSlot}</span>}
      </div>
    </Field>
  );
}

// ---------- PasswordInput (ko'z ikonkasi bilan) ----------

export function PasswordInput(props: Omit<InputProps, "type" | "rightSlot">) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      rightSlot={
        <button
          type="button"
          className={styles.eyeButton}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
          tabIndex={-1}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
}

// ---------- Textarea ----------

interface TextareaProps extends ControlProps, ComponentProps<"textarea"> {}

export function Textarea({ label, error, hint, required, fieldClassName, className, id, rows = 4, ...rest }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <Field label={label} htmlFor={inputId} error={error} hint={hint} required={required} className={fieldClassName}>
      <textarea
        rows={rows}
        className={clsx(styles.control, styles.textarea, className)}
        required={required}
        {...a11yProps(inputId, error)}
        {...rest}
      />
    </Field>
  );
}

// ---------- Select ----------

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends ControlProps, ComponentProps<"select"> {
  options: SelectOption[];
  placeholder?: string;
}

export function Select({ label, error, hint, required, fieldClassName, options, placeholder, className, id, ...rest }: SelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <Field label={label} htmlFor={inputId} error={error} hint={hint} required={required} className={fieldClassName}>
      <select
        className={clsx(styles.control, styles.select, className)}
        required={required}
        {...a11yProps(inputId, error)}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// ---------- Switch ----------

interface SwitchProps extends Omit<ComponentProps<"input">, "type"> {
  label: string;
  description?: string;
}

export function Switch({ label, description, className, id, ...rest }: SwitchProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <label htmlFor={inputId} className={clsx(styles.switchRow, className)}>
      <span className={styles.switchText}>
        <span className={styles.switchLabel}>{label}</span>
        {description && <span className={styles.switchDescription}>{description}</span>}
      </span>
      <input id={inputId} type="checkbox" role="switch" className={styles.switchInput} {...rest} />
      <span className={styles.switchTrack} aria-hidden="true">
        <span className={styles.switchThumb} />
      </span>
    </label>
  );
}
