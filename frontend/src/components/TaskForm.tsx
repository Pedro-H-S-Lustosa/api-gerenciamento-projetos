import { useState, type FormEvent } from 'react';
import type { Category, Task, TaskInput, TaskPriority, TaskStatus } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';

interface Props {
  task?: Task;
  categories: Category[];
  error: string;
  onCancel: () => void;
  onSubmit: (input: TaskInput) => void;
}

export default function TaskForm({ task, categories, error, onCancel, onSubmit }: Props) {
  const [input, setInput] = useState<TaskInput>({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'pendente',
    priority: task?.priority ?? 'media',
    due_date: task?.due_date ?? '',
    category_ids: task?.categories?.map((c) => c.id) ?? [],
  });

  function toggleCategory(id: number) {
    setInput((current) => ({
      ...current,
      category_ids: current.category_ids.includes(id)
        ? current.category_ids.filter((c) => c !== id)
        : [...current.category_ids, id],
    }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({
      ...input,
      description: input.description || null,
      due_date: input.due_date || null,
    });
  }

  return (
    <form onSubmit={submit}>
      <label>
        Título
        <input
          value={input.title}
          onChange={(e) => setInput({ ...input, title: e.target.value })}
          required
          autoFocus
        />
      </label>
      <label>
        Descrição
        <textarea
          rows={3}
          value={input.description ?? ''}
          onChange={(e) => setInput({ ...input, description: e.target.value })}
        />
      </label>
      <div className="row">
        <label>
          Status
          <select
            value={input.status}
            onChange={(e) => setInput({ ...input, status: e.target.value as TaskStatus })}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Prioridade
          <select
            value={input.priority}
            onChange={(e) => setInput({ ...input, priority: e.target.value as TaskPriority })}
          >
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Prazo
          <input
            type="date"
            value={input.due_date ?? ''}
            onChange={(e) => setInput({ ...input, due_date: e.target.value })}
          />
        </label>
      </div>

      <fieldset>
        <legend>Categorias</legend>
        {categories.length === 0 && <span className="muted">Nenhuma categoria cadastrada.</span>}
        <div className="checkboxes">
          {categories.map((category) => (
            <label key={category.id} className="checkbox">
              <input
                type="checkbox"
                checked={input.category_ids.includes(category.id)}
                onChange={() => toggleCategory(category.id)}
              />
              {category.description}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p className="error">{error}</p>}
      <div className="actions end">
        <button type="button" className="secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit">Salvar</button>
      </div>
    </form>
  );
}
