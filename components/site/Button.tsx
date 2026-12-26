import type { ButtonHTMLAttributes, AnchorHTMLAttributes, Ref } from 'react';
import css from './Button.module.css';

type Size = 'save' | 'copy' | 'get';
type Common = { size: Size; className?: string };

/** The ink pill. At most one of them is in view at any time. */
export function Button({ size, className = '', ref, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return <button type="button" ref={ref} className={`${css.ink} ${css[size]} ${className}`} {...rest} />;
}
export function ButtonLink({ size, className = '', ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`${css.ink} ${css[size]} ${className}`} {...rest} />;
}
