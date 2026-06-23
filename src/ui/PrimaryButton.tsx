import type { ButtonHTMLAttributes, ReactNode } from 'react';

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  wide?: boolean;
  icon?: 'play' | 'difficulty' | 'settings' | 'download' | 'upload' | 'home' | 'refresh';
};

export function PrimaryButton({
  children,
  variant = 'primary',
  wide = false,
  icon,
  className = '',
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      className={`primary-button primary-button--${variant} ${wide ? 'primary-button--wide' : ''} ${className}`}
      {...props}
    >
      {icon ? <span className={`button-icon button-icon--${icon}`} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
