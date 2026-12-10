import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import type { Category } from '../types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [newDescription, setNewDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api
      .listCategories()
      .then((res) => setCategories(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await api.createCategory(newDescription);
      setNewDescription('');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function saveEdit(id: number) {
    setError('');
    try {
      await api.updateCategory(id, editingText);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(category: Category) {
    if (!confirm(`Excluir a categoria "${category.description}"?`)) return;
    setError('');
    try {
      await api.deleteCategory(category.id);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Categorias</h1>
      </div>
      <p className="muted">As categorias são compartilhadas entre todos os usuários.</p>

      <form className="inline-form" onSubmit={create}>
        <input
          placeholder="Nova categoria"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          required
        />
        <button type="submit">Adicionar</button>
      </form>

      {error && <p className="error">{error}</p>}
      {!categories && !error && <p className="muted">Carregando...</p>}

      <ul className="card list">
        {categories?.map((category) => (
          <li key={category.id}>
            {editingId === category.id ? (
              <>
                <input value={editingText} onChange={(e) => setEditingText(e.target.value)} autoFocus />
                <div className="actions">
                  <button className="small" onClick={() => saveEdit(category.id)}>
                    Salvar
                  </button>
                  <button className="secondary small" onClick={() => setEditingId(null)}>
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="tag">{category.description}</span>
                <div className="actions">
                  <button
                    className="secondary small"
                    onClick={() => {
                      setEditingId(category.id);
                      setEditingText(category.description);
                    }}
                  >
                    Editar
                  </button>
                  <button className="danger small" onClick={() => remove(category)}>
                    Excluir
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
        {categories?.length === 0 && <li className="muted">Nenhuma categoria cadastrada.</li>}
      </ul>
    </section>
  );
}
