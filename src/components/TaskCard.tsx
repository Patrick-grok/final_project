import { Link } from 'react-router-dom';
import type { Task } from '../types';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

export function TaskListHeader() {
  return (
    <li className={`${styles.row} ${styles.head}`}>
      <span />
      <span>Название</span>
      <span>Категория</span>
      <span>Статус</span>
    </li>
  );
}

export default function TaskCard({ task, isFavorite, onToggleFavorite }: TaskCardProps) {
  return (
    <li className={styles.row}>
      <button
        type="button"
        className={`${styles.check} ${isFavorite ? styles.checked : ''}`}
        onClick={() => onToggleFavorite(task.id)}
        aria-pressed={isFavorite}
        title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
      >
        {isFavorite ? '✓' : ''}
      </button>
      <Link to={`/tasks/${task.id}`} className={task.is_completed ? styles.done : undefined}>
        {task.title}
      </Link>
      <span style={{ color: task.category.color }}>{task.category.name}</span>
      <span className={styles.status}>{task.is_completed ? 'Выполнена' : 'В работе'}</span>
    </li>
  );
}
