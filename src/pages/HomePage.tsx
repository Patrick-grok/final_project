import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import Button from '../components/Button';
import { Empty, ErrorMessage, Loader } from '../components/Status';
import TaskCard, { TaskListHeader } from '../components/TaskCard';
import { useRequest } from '../hooks/useRequest';
import { useFavoritesStore, type TaskFilter } from '../store/useFavoritesStore';
import type { Task } from '../types';
import page from './Page.module.css';

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'В работе' },
  { value: 'done', label: 'Выполненные' },
  { value: 'favorites', label: 'Избранные' },
];

function applyFilter(tasks: Task[], filter: TaskFilter, favoriteIds: number[]): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((t) => !t.is_completed);
    case 'done':
      return tasks.filter((t) => t.is_completed);
    case 'favorites':
      return tasks.filter((t) => favoriteIds.includes(t.id));
    default:
      return tasks;
  }
}

export default function HomePage() {
  const { state, reload } = useRequest(tasksApi.getAll, []);
  const { favoriteIds, filter, setFilter, toggleFavorite } = useFavoritesStore();
  const navigate = useNavigate();

  return (
    <section>
      <div className={page.header}>
        <h1>Задачи</h1>
        <Button onClick={() => navigate('/tasks/new')}>+ Новая задача</Button>
      </div>

      <div className={page.filters}>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={filter === f.value ? page.active : undefined}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {state.status === 'loading' && <Loader />}
      {state.status === 'error' && <ErrorMessage message={state.error} onRetry={reload} />}
      {state.status === 'success' &&
        (() => {
          const visible = applyFilter(state.data, filter, favoriteIds);
          return visible.length === 0 ? (
            <Empty text="Задач нет" />
          ) : (
            <ul className={page.list}>
              <TaskListHeader />
              {visible.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isFavorite={favoriteIds.includes(task.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </ul>
          );
        })()}
    </section>
  );
}
