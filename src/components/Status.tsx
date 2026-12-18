import Button from './Button';
import styles from './Status.module.css';

export function Loader({ text = 'Загрузка...' }: { text?: string }) {
  return <p role="status">{text}</p>;
}

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <p className={styles.error} role="alert">
      {message} {onRetry && <Button onClick={onRetry}>Повторить</Button>}
    </p>
  );
}

export function Empty({ text }: { text: string }) {
  return <p>{text}</p>;
}
