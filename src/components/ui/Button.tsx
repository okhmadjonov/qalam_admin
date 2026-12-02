import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import { Link, type LinkProps } from "react-router";

import styles from "./Button.module.scss";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
}

interface ButtonProps extends BaseProps, ComponentProps<"button"> {
  loading?: boolean;
}

function classes({ variant = "primary", size = "md", fullWidth }: BaseProps, className?: string) {
  return clsx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className);
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  fullWidth,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, fullWidth }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon}
      {children != null && <span className={styles.label}>{children}</span>}
      {iconRight}
    </button>
  );
}

interface ButtonLinkProps extends BaseProps, LinkProps {}

export function ButtonLink({ variant, size, icon, iconRight, fullWidth, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, size, fullWidth }, className)} {...rest}>
      {icon}
      {children != null && <span className={styles.label}>{children as ReactNode}</span>}
      {iconRight}
    </Link>
  );
}

interface IconButtonProps extends ComponentProps<"button"> {
  label: string;
  variant?: "ghost" | "secondary" | "danger";
  size?: "sm" | "md";
}

export function IconButton({ label, variant = "ghost", size = "md", className, children, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={clsx(styles.iconButton, styles[`icon-${variant}`], styles[`icon-${size}`], className)}
      {...rest}
    >
      {children}
    </button>
  );
}
