export interface Category {
  name: string;
  color: string;
}

export interface TaskCreate {
  title: string;
  description: string;
  is_completed: boolean;
  category: Category;
}

export interface TaskUpdate {
  is_completed: boolean;
}

export interface Task extends TaskCreate {
  id: number;
  owner: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AccessTokenResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  email: string;
  name: string;
}

export interface ApiErrorBody {
  detail: string | { msg: string; loc: (string | number)[] }[];
}

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };
