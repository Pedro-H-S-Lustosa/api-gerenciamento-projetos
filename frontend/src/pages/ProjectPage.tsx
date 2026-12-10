import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import type { Category, Paginated, Project, Task, TaskInput, TaskStatus } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import TaskForm from '../components/TaskForm';

interface Props {
  id: number;
  onBack: () => void;
}

interface Filters {
  status: string;
  priority: string;
  category_id: string;
}

/** Formata "2026-12-31" como "31/12/2026" */
function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export default function ProjectPage({ id, onBack }: Props) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Paginated<Task> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<Filters>({ status: '', priority: '', category_id: '' });
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  // undefined = modal fechado; null = nova tarefa; Task = editar
  const [editing, setEditing] = useState<Task | null | undefined>(undefined);
  const [formError, setFormError] = useState('');

  const loadProject = useCallback(() => {
    api
      .getProject(id)
      .then((res) => setProject(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  const loadTasks = useCallback(() => {
    api
      .listTasks(id, { ...filters, page })
      .then(setTasks)
      .catch((err) => setError(errorMessage(err)));
  }, [id, filters, page]);

  useEffect(() => {
    loadProject();
    api.listCategories().then((res) => setCategories(res.data)).catch(() => {});
  }, [loadProject]);

  useEffect(loadTasks, [loadTasks]);

  function changeFilter(name: keyof Filters, value: string) {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  }

  async function saveTask(input: TaskInput) {
    setFormError('');
    try {
      if (editing) await api.updateTask(editing.id, input);
      else await api.createTask(id, input);
      setEditing(undefined);
      loadTasks();
      loadProject();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  }

  async function changeStatus(task: Task, status: TaskStatus) {
    setError('');
    try {
      await api.updateTaskStatus(task.id, status);
      loadTasks();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function removeTask(task: Task) {
    if (!confirm(`Excluir a tarefa "${task.title}"?`)) return;
    try {
      await api.deleteTask(task.id);
      loadTasks();
      loadProject();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <section>
      <button className="link back" onClick={onBack}>
        ← Voltar para projetos
      </button>

      <div className="page-header">
        <div>
          <h1>{project?.title ?? 'Carregando...'}</h1>
          {project?.description && <p className="muted">{project.description}</p>}
        </div>
        <button onClick={() => { setFormError(''); setEditing(null); }}>+ Nova tarefa</button>
      </div>

      <div className="filters">
        <select value={filters.status} onChange={(e) => changeFilter('status', e.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={filters.priority} onChange={(e) => changeFilter('priority', e.target.value)}>
          <option value="">Todas as prioridades</option>
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={filters.category_id}
          onChange={(e) => changeFilter('category_id', e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.description}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {tasks && tasks.data.length === 0 && <p className="muted">Nenhuma tarefa encontrada.</p>}

      <div className="task-list">
        {tasks?.data.map((task) => (
          <article key={task.id} className={`card task status-${task.status}`}>
            <div className="task-main">
              <h3>{task.title}</h3>
              {task.description && <p className="muted">{task.description}</p>}
              <div className="tags">
                <span className={`badge priority-${task.priority}`}>
                  Prioridade {PRIORITY_LABELS[task.priority].toLowerCase()}
                </span>
                {task.due_date && <span className="badge">Prazo {formatDate(task.due_date)}</span>}
                {task.categories?.map((category) => (
                  <span key={category.id} className="tag">
                    {category.description}
                  </span>
                ))}
              </div>
            </div>
            <div className="task-side">
              <select
                value={task.status}
                onChange={(e) => changeStatus(task, e.target.value as TaskStatus)}
                title="Alterar status"
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="actions">
                <button className="secondary small" onClick={() => { setFormError(''); setEditing(task); }}>
                  Editar
                </button>
                <button className="danger small" onClick={() => removeTask(task)}>
                  Excluir
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {tasks && (
        <Pagination page={tasks.meta.current_page} lastPage={tasks.meta.last_page} onChange={setPage} />
      )}

      {editing !== undefined && (
        <Modal title={editing ? 'Editar tarefa' : 'Nova tarefa'} onClose={() => setEditing(undefined)}>
          <TaskForm
            task={editing ?? undefined}
            categories={categories}
            error={formError}
            onCancel={() => setEditing(undefined)}
            onSubmit={saveTask}
          />
        </Modal>
      )}
    </section>
  );
}
