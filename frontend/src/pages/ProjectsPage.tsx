import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import type { Paginated, Project } from '../types';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';

interface Props {
  onOpen: (id: number) => void;
}

export default function ProjectsPage({ onOpen }: Props) {
  const [result, setResult] = useState<Paginated<Project> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  // null = modal fechado; { id: undefined } = novo projeto; { id } = editar
  const [editing, setEditing] = useState<{ id?: number; title: string; description: string } | null>(null);
  const [formError, setFormError] = useState('');

  const load = useCallback(() => {
    api
      .listProjects(page)
      .then(setResult)
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  useEffect(load, [load]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setFormError('');
    const input = { title: editing.title, description: editing.description || null };
    try {
      if (editing.id) await api.updateProject(editing.id, input);
      else await api.createProject(input);
      setEditing(null);
      load();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  }

  async function remove(project: Project) {
    if (!confirm(`Excluir o projeto "${project.title}" e todas as suas tarefas?`)) return;
    try {
      await api.deleteProject(project.id);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Meus projetos</h1>
        <button onClick={() => { setFormError(''); setEditing({ title: '', description: '' }); }}>
          + Novo projeto
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {!result && !error && <p className="muted">Carregando...</p>}
      {result && result.data.length === 0 && (
        <p className="muted">Você ainda não tem projetos. Crie o primeiro!</p>
      )}

      <div className="grid">
        {result?.data.map((project) => (
          <article key={project.id} className="card project-card">
            <h3 onClick={() => onOpen(project.id)}>{project.title}</h3>
            <p className="muted">{project.description || 'Sem descrição'}</p>
            <p className="small-text">{project.tasks_count ?? 0} tarefa(s)</p>
            <div className="actions">
              <button className="small" onClick={() => onOpen(project.id)}>
                Ver tarefas
              </button>
              <button
                className="secondary small"
                onClick={() => {
                  setFormError('');
                  setEditing({
                    id: project.id,
                    title: project.title,
                    description: project.description ?? '',
                  });
                }}
              >
                Editar
              </button>
              <button className="danger small" onClick={() => remove(project)}>
                Excluir
              </button>
            </div>
          </article>
        ))}
      </div>

      {result && (
        <Pagination page={result.meta.current_page} lastPage={result.meta.last_page} onChange={setPage} />
      )}

      {editing && (
        <Modal title={editing.id ? 'Editar projeto' : 'Novo projeto'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <label>
              Título
              <input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
                autoFocus
              />
            </label>
            <label>
              Descrição
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            {formError && <p className="error">{formError}</p>}
            <div className="actions end">
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button type="submit">Salvar</button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
