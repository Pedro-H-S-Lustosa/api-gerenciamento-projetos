import type {
  AuthResponse,
  Category,
  Paginated,
  ProfileInput,
  Project,
  Task,
  TaskInput,
  TaskStatus,
  User,
} from './types';

const TOKEN_KEY = 'gp_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Erro devolvido pela API, com as mensagens de validação (422) quando houver */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

/** Chamada genérica à API: adiciona o token Bearer e trata os erros */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  // Arquivos (FormData) vão como multipart; o navegador define o Content-Type sozinho
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      tokenStorage.clear();
      window.dispatchEvent(new Event('gp:logout'));
    }
    throw new ApiError(response.status, data.message ?? 'Erro inesperado.', data.errors ?? {});
  }

  return data as T;
}

/** Monta a query string ignorando valores vazios */
function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const api = {
  // Autenticação
  login: (email: string, password: string) =>
    request<AuthResponse>('POST', '/login', { email, password }),
  register: (name: string, email: string, password: string, password_confirmation: string) =>
    request<AuthResponse>('POST', '/register', { name, email, password, password_confirmation }),
  logout: () => request<{ message: string }>('POST', '/logout'),
  me: () => request<{ data: User }>('GET', '/me'),

  // Configurações do usuário
  updateProfile: (input: ProfileInput) => request<{ data: User }>('PUT', '/me', input),
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return request<{ data: User }>('POST', '/me/avatar', form);
  },
  deleteAvatar: () => request<{ data: User }>('DELETE', '/me/avatar'),

  // Projetos
  listProjects: (page = 1) => request<Paginated<Project>>('GET', `/projects${query({ page })}`),
  getProject: (id: number) => request<{ data: Project }>('GET', `/projects/${id}`),
  createProject: (input: { title: string; description: string | null }) =>
    request<{ data: Project }>('POST', '/projects', input),
  updateProject: (id: number, input: { title: string; description: string | null }) =>
    request<{ data: Project }>('PUT', `/projects/${id}`, input),
  deleteProject: (id: number) => request<void>('DELETE', `/projects/${id}`),

  // Tarefas
  listTasks: (
    projectId: number,
    filters: { status?: string; priority?: string; category_id?: string; page?: number },
  ) => request<Paginated<Task>>('GET', `/projects/${projectId}/tasks${query(filters)}`),
  createTask: (projectId: number, input: TaskInput) =>
    request<{ data: Task }>('POST', `/projects/${projectId}/tasks`, input),
  updateTask: (id: number, input: Partial<TaskInput>) =>
    request<{ data: Task }>('PUT', `/tasks/${id}`, input),
  updateTaskStatus: (id: number, status: TaskStatus) =>
    request<{ data: Task }>('PATCH', `/tasks/${id}/status`, { status }),
  deleteTask: (id: number) => request<void>('DELETE', `/tasks/${id}`),

  // Categorias
  listCategories: () => request<Paginated<Category>>('GET', '/categories?per_page=100'),
  createCategory: (description: string) =>
    request<{ data: Category }>('POST', '/categories', { description }),
  updateCategory: (id: number, description: string) =>
    request<{ data: Category }>('PUT', `/categories/${id}`, { description }),
  deleteCategory: (id: number) => request<void>('DELETE', `/categories/${id}`),
};

/** Junta a mensagem principal com os erros de validação em um texto só */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const details = Object.values(error.errors).flat();
    return details.length ? details.join(' ') : error.message;
  }
  return 'Não foi possível falar com a API. Ela está rodando?';
}
