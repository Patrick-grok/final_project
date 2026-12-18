import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import Button from '../components/Button';
import type { LocationState } from '../components/PrivateRoute';
import { ErrorMessage } from '../components/Status';
import { useAuthStore } from '../store/useAuthStore';
import type { LoginRequest, RequestState } from '../types';
import form from './Form.module.css';

type FormErrors = Partial<Record<keyof LoginRequest, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: LoginRequest): FormErrors {
  const errors: FormErrors = {};
  if (!values.email.trim()) errors.email = 'Введите email';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Некорректный email';
  if (!values.password) errors.password = 'Введите пароль';
  else if (values.password.length < 6) errors.password = 'Пароль не короче 6 символов';
  return errors;
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? '/profile';

  const [values, setValues] = useState<LoginRequest>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [request, setRequest] = useState<RequestState<null>>({ status: 'idle' });

  if (isAuthenticated && request.status === 'idle') return <Navigate to={from} replace />;

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setRequest({ status: 'loading' });
    try {
      await login(values);
      setRequest({ status: 'success', data: null });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setRequest({ status: 'error', error: getErrorMessage(err) });
    }
  };

  return (
    <section>
      <form className={form.form} onSubmit={handleSubmit} noValidate>
        <h1>Вход</h1>

        <label className={form.field}>
          <span>Email</span>
          <input
            className={errors.email ? form.invalid : undefined}
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            autoComplete="username"
          />
          {errors.email && <span className={form.error}>{errors.email}</span>}
        </label>

        <label className={form.field}>
          <span>Пароль</span>
          <input
            className={errors.password ? form.invalid : undefined}
            type="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
          {errors.password && <span className={form.error}>{errors.password}</span>}
        </label>

        {request.status === 'error' && <ErrorMessage message={request.error} />}

        <Button type="submit" disabled={request.status === 'loading'}>
          {request.status === 'loading' ? 'Вход...' : 'Войти'}
        </Button>
        <p>Тестовый пользователь: patrick@gmail.com / patrick1985</p>
      </form>
    </section>
  );
}
