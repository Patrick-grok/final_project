import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import Button from '../components/Button';
import { ErrorMessage } from '../components/Status';
import { useMutation } from '../hooks/useRequest';
import type { TaskCreate } from '../types';
import form from './Form.module.css';

interface TaskFormValues {
  title: string;
  description: string;
  categoryName: string;
  categoryColor: string;
  isCompleted: boolean;
}

type FormErrors = Partial<Record<keyof TaskFormValues, string>>;

const INITIAL: TaskFormValues = {
  title: '',
  description: '',
  categoryName: '',
  categoryColor: '#4f46e5',
  isCompleted: false,
};

function validate(v: TaskFormValues): FormErrors {
  const errors: FormErrors = {};
  if (v.title.trim().length < 3) errors.title = 'Название не менее 3 символов';
  if (!v.description.trim()) errors.description = 'Введите описание';
  if (!v.categoryName.trim()) errors.categoryName = 'Введите категорию';
  return errors;
}

function toTaskCreate(v: TaskFormValues): TaskCreate {
  return {
    title: v.title.trim(),
    description: v.description.trim(),
    is_completed: v.isCompleted,
    category: { name: v.categoryName.trim(), color: v.categoryColor },
  };
}

export default function NewTaskPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<TaskFormValues>(INITIAL);
  const [errors, setErrors] = useState<FormErrors>({});
  const create = useMutation(tasksApi.create);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    const next = e.target instanceof HTMLInputElement && e.target.type === 'checkbox' ? e.target.checked : value;
    setValues((v) => ({ ...v, [name]: next }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const task = await create.run(toTaskCreate(values));
    if (task) navigate(`/tasks/${task.id}`);
  };

  const inputClass = (field: keyof TaskFormValues): string | undefined =>
    errors[field] ? form.invalid : undefined;

  return (
    <section>
      <h1>Новая задача</h1>
      <form className={form.form} onSubmit={handleSubmit} noValidate>
        <label className={form.field}>
          <span>Название</span>
          <input className={inputClass('title')} name="title" value={values.title} onChange={handleChange} />
          {errors.title && <span className={form.error}>{errors.title}</span>}
        </label>

        <label className={form.field}>
          <span>Описание</span>
          <textarea
            className={inputClass('description')}
            name="description"
            rows={4}
            value={values.description}
            onChange={handleChange}
          />
          {errors.description && <span className={form.error}>{errors.description}</span>}
        </label>

          <label className={form.field}>
            <span>Категория</span>
            <input
              className={inputClass('categoryName')}
              name="categoryName"
              value={values.categoryName}
              onChange={handleChange}
            />
            {errors.categoryName && <span className={form.error}>{errors.categoryName}</span>}
          </label>
          <label className={form.field}>
            <span>Цвет</span>
            <input
              type="color"
              name="categoryColor"
              value={values.categoryColor}
              onChange={handleChange}
            />
          </label>

        <label>
          <input type="checkbox" name="isCompleted" checked={values.isCompleted} onChange={handleChange} />
          Уже выполнена
        </label>

        {create.state.status === 'error' && <ErrorMessage message={create.state.error} />}

        <Button type="submit" disabled={create.state.status === 'loading'}>
          {create.state.status === 'loading' ? 'Сохранение...' : 'Создать'}
        </Button>
      </form>
    </section>
  );
}
