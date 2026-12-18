import type { Task, TaskCreate, TaskUpdate } from '../types';
import { apiClient } from './client';

export const tasksApi = {
  getAll: async (): Promise<Task[]> => (await apiClient.get<Task[]>('/tasks')).data,
  getById: async (id: number): Promise<Task> => (await apiClient.get<Task>(`/tasks/${id}`)).data,
  create: async (body: TaskCreate): Promise<Task> => (await apiClient.post<Task>('/tasks', body)).data,
  update: async (id: number, body: TaskUpdate): Promise<Task> =>
    (await apiClient.patch<Task>(`/tasks/${id}`, body)).data,
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },
};
