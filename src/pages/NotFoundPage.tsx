import { Link, useLocation } from 'react-router-dom';

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section>
      <h1>404</h1>
      <p>Страница «{pathname}» не найдена</p>
      <Link to="/">На главную</Link>
    </section>
  );
}
