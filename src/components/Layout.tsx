import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import Button from './Button';
import styles from './Layout.module.css';

const linkClass = ({ isActive }: { isActive: boolean }): string => (isActive ? styles.active : '');

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const favoritesCount = useFavoritesStore((s) => s.favoriteIds.length);
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <nav className={styles.nav}>
        <NavLink to="/" end className={linkClass}>
          Задачи
        </NavLink>
        <NavLink to="/tasks/new" className={linkClass}>
          Новая задача
        </NavLink>
        <NavLink to="/profile" className={linkClass}>
          Профиль ({favoritesCount})
        </NavLink>
        {isAuthenticated && user ? (
          <>
            <span>{user.name}</span>
            <Button onClick={handleLogout}>Выйти</Button>
          </>
        ) : (
          <NavLink to="/login" className={linkClass}>
            Войти
          </NavLink>
        )}
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}
