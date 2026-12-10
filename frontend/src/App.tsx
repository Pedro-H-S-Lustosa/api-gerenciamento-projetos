import { useEffect, useState } from 'react';
import { api, tokenStorage } from './api';
import type { User } from './types';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import CategoriesPage from './pages/CategoriesPage';
import SettingsPage from './pages/SettingsPage';
import Avatar from './components/Avatar';

/** Telas da aplicação (navegação simples, sem biblioteca de rotas) */
type View =
  | { page: 'projects' }
  | { page: 'project'; id: number }
  | { page: 'categories' }
  | { page: 'settings' };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>({ page: 'projects' });

  // Ao abrir a página, se já existe um token salvo, busca o usuário logado
  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((res) => setUser(res.data))
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  // Se a API responder 401 (token inválido), volta para o login
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('gp:logout', onLogout);
    return () => window.removeEventListener('gp:logout', onLogout);
  }, []);

  async function logout() {
    try {
      await api.logout();
    } finally {
      tokenStorage.clear();
      setUser(null);
      setView({ page: 'projects' });
    }
  }

  if (loading) return <p className="center muted">Carregando...</p>;

  if (!user) {
    return (
      <LoginPage
        onLogin={(loggedUser, token) => {
          tokenStorage.set(token);
          setUser(loggedUser);
        }}
      />
    );
  }

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand" onClick={() => setView({ page: 'projects' })}>
          Gerenciador de Projetos
        </div>
        <nav>
          <button
            className={view.page === 'projects' || view.page === 'project' ? 'link active' : 'link'}
            onClick={() => setView({ page: 'projects' })}
          >
            Projetos
          </button>
          <button
            className={view.page === 'categories' ? 'link active' : 'link'}
            onClick={() => setView({ page: 'categories' })}
          >
            Categorias
          </button>
          <button
            className={view.page === 'settings' ? 'link active' : 'link'}
            onClick={() => setView({ page: 'settings' })}
          >
            Configurações
          </button>
        </nav>
        <div className="user">
          <button
            className="user-button"
            onClick={() => setView({ page: 'settings' })}
            title="Configurações do usuário"
          >
            <Avatar user={user} size={32} />
            <span>{user.name}</span>
          </button>
          <button className="secondary small" onClick={logout}>
            Sair
          </button>
        </div>
      </header>

      <main className="content">
        {view.page === 'projects' && (
          <ProjectsPage onOpen={(id) => setView({ page: 'project', id })} />
        )}
        {view.page === 'project' && (
          <ProjectPage id={view.id} onBack={() => setView({ page: 'projects' })} />
        )}
        {view.page === 'categories' && <CategoriesPage />}
        {view.page === 'settings' && <SettingsPage user={user} onChange={setUser} />}
      </main>
    </div>
  );
}
