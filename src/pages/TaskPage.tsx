import { Link, useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import Button from '../components/Button';
import { ErrorMessage, Loader } from '../components/Status';
import { useMutation, useRequest } from '../hooks/useRequest';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import page from './Page.module.css';

type TaskParams = {
  taskId: string;
};

export default function TaskPage() {
  const { taskId } = useParams<TaskParams>();
  const id = Number(taskId);
  const isValidId = Number.isInteger(id) && id > 0;

  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { favoriteIds, toggleFavorite, removeFavorite } = useFavoritesStore();

  const { state, reload, setState } = useRequest(
    () => (isValidId ? tasksApi.getById(id) : Promise.reject(new Error('Некорректный id задачи'))),
    [id],
  );
  const toggle = useMutation(tasksApi.update);
  const remove = useMutation(tasksApi.remove);

  const handleToggle = async (isCompleted: boolean): Promise<void> => {
    const updated = await toggle.run(id, { is_completed: !isCompleted });
    if (updated) setState({ status: 'success', data: updated });
  };

  const handleDelete = async (): Promise<void> => {
    if (!window.confirm('Удалить задачу?')) return;
    await remove.run(id);
    removeFavorite(id);
    navigate('/');
  };

  return (
    <section>
      <Link to="/">
        ← Ко всем задачам
      </Link>

      {state.status === 'loading' && <Loader />}
      {state.status === 'error' && <ErrorMessage message={state.error} onRetry={isValidId ? reload : undefined} />}
      {state.status === 'success' && (
        <article>
          <h1>
            #{state.data.id} {state.data.title}
          </h1>
          <p className={page.muted}>
            <span style={{ color: state.data.category.color }}>{state.data.category.name}</span> ·{' '}
            {state.data.is_completed ? 'Выполнена' : 'В работе'} · Автор: {state.data.owner}
          </p>
          <p>{state.data.description}</p>

          <div>
            <Button onClick={() => toggleFavorite(id)}>
              {favoriteIds.includes(id) ? '✓ В избранном' : 'В избранное'}
            </Button>
            {isAuthenticated ? (
              <>
                <Button
                  onClick={() => handleToggle(state.data.is_completed)}
                  disabled={toggle.state.status === 'loading'}
                >
                  {toggle.state.status === 'loading'
                    ? 'Сохранение...'
                    : state.data.is_completed
                      ? 'Вернуть в работу'
                      : 'Отметить выполненной'}
                </Button>
                <Button variant="danger" onClick={handleDelete} disabled={remove.state.status === 'loading'}>
                  {remove.state.status === 'loading' ? 'Удаление...' : 'Удалить'}
                </Button>
              </>
            ) : (
              <span className={page.muted}>
                <Link to="/login">Войдите</Link>, чтобы изменять задачу
              </span>
            )}
          </div>
          {toggle.state.status === 'error' && <ErrorMessage message={toggle.state.error} />}
          {remove.state.status === 'error' && <ErrorMessage message={remove.state.error} />}
        </article>
      )}
    </section>
  );
}
