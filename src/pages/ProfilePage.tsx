import { Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { tasksApi } from '../api/tasks';
import Button from '../components/Button';
import { Empty, ErrorMessage, Loader } from '../components/Status';
import { useRequest } from '../hooks/useRequest';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import page from './Page.module.css';

export default function ProfilePage() {
  const logout = useAuthStore((s) => s.logout);
  const { favoriteIds, removeFavorite, clearFavorites } = useFavoritesStore();

  // данные профиля запрашиваются с /auth/me
  const profile = useRequest(authApi.me, []);
  const tasks = useRequest(tasksApi.getAll, []);

  return (
    <section>
      <div className={page.header}>
        <h1>Профиль</h1>
        <Button onClick={logout}>Выйти</Button>
      </div>

      <div>
        {profile.state.status === 'loading' && <Loader />}
        {profile.state.status === 'error' && <ErrorMessage message={profile.state.error} onRetry={profile.reload} />}
        {profile.state.status === 'success' && (
          <p>
            {profile.state.data.name} <span className={page.muted}>({profile.state.data.email})</span>
          </p>
        )}
      </div>

      <div>
        <div className={page.header}>
          <h2>Избранные задачи ({favoriteIds.length})</h2>
          {favoriteIds.length > 0 && (
            <Button variant="danger" onClick={clearFavorites}>
              Очистить
            </Button>
          )}
        </div>
        {tasks.state.status === 'loading' && <Loader />}
        {tasks.state.status === 'error' && <ErrorMessage message={tasks.state.error} onRetry={tasks.reload} />}
        {tasks.state.status === 'success' &&
          (() => {
            const favorites = tasks.state.data.filter((t) => favoriteIds.includes(t.id));
            return favorites.length === 0 ? (
              <Empty text="В избранном пока пусто — отметьте задачи звёздочкой" />
            ) : (
              <ul>
                {favorites.map((t) => (
                  <li key={t.id}>
                    <Link to={`/tasks/${t.id}`}>{t.title}</Link>{' '}
                    <Button onClick={() => removeFavorite(t.id)}>Убрать</Button>
                  </li>
                ))}
              </ul>
            );
          })()}
      </div>
    </section>
  );
}
