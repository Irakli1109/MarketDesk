import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

const Icon = ({ size = 20, children, ...rest }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    {children}
  </svg>
);

export const Sun = (p: P) => (
  <Icon {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Icon>
);
export const Moon = (p: P) => <Icon {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Icon>;
export const ChevronLeft = (p: P) => <Icon size={16} {...p}><path d="M15 18l-6-6 6-6" /></Icon>;
export const ChevronRight = (p: P) => <Icon size={16} {...p}><path d="M9 18l6-6-6-6" /></Icon>;
export const Info = (p: P) => <Icon size={22} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v.01M11 12h1v5h1" /></Icon>;
export const Plus = (p: P) => <Icon size={18} {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const Trash = (p: P) => <Icon size={18} {...p}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></Icon>;
export const Bell = (p: P) => (
  <Icon size={18} {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></Icon>
);
