import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger';
}

export default function Button({ variant = 'primary', ...rest }: ButtonProps) {
  return <button className={`${styles.button} ${variant === 'danger' ? styles.danger : ''}`} {...rest} />;
}
