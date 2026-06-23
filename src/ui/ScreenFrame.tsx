import type { ReactNode } from 'react';

type ScreenFrameProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  step?: string;
  className?: string;
};

export function ScreenFrame({ title, subtitle, children, actions, step, className = '' }: ScreenFrameProps) {
  return (
    <main className={`screen-frame ${className}`}>
      {step ? <div className="screen-step">{step}</div> : null}
      <header className="screen-header">
        <div>
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {actions ? <div className="screen-actions">{actions}</div> : null}
      </header>
      {children}
    </main>
  );
}
