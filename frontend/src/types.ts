// Tipos que espelham as respostas JSON da API Laravel (API Resources)

export type TaskStatus = 'pendente' | 'em_andamento' | 'concluida';
export type TaskPriority = 'baixa' | 'media' | 'alta';
export type Gender = 'masculino' | 'feminino' | 'outro' | 'prefiro_nao_informar';

export interface User {
  id: number;
  name: string;
  email: string;
  birth_date: string | null;
  gender: Gender | null;
  avatar_url: string | null;
  created_at: string;
}

/** Dados enviados ao salvar as configurações do usuário */
export interface ProfileInput {
  name: string;
  email: string;
  birth_date: string | null;
  gender: Gender | null;
}

export interface Category {
  id: number;
  description: string;
  tasks_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  tasks_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  categories?: Category[];
  created_at: string;
  updated_at: string;
}

/** Resposta paginada padrão do Laravel */
export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: 'Bearer';
}

/** Dados enviados ao criar/editar uma tarefa */
export interface TaskInput {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  category_ids: number[];
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

export const GENDER_LABELS: Record<Gender, string> = {
  masculino: 'Masculino',
  feminino: 'Feminino',
  outro: 'Outro',
  prefiro_nao_informar: 'Prefiro não informar',
};
