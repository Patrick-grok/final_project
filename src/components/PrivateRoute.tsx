import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Loader } from './Status';

export interface LocationState {
  from?: string;
}

export default function PrivateRoute() {
  const { isAuthenticated, isReady } = useAuthStore();
  const location = useLocation();

  if (!isReady) return <Loader text="Проверка авторизации..." />;

  if (!isAuthenticated) {
    const state: LocationState = { from: location.pathname };
    return <Navigate to="/login" replace state={state} />;
  }

  return <Outlet />;
}
