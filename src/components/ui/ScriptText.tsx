import type { CSSProperties, ReactNode } from 'react';

export default function ScriptText({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={`font-script ${className}`} style={style}>
      {children}
    </span>
  );
}
