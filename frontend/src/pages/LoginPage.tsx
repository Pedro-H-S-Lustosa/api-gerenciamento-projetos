import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import type { User } from '../types';

interface Props {
  onLogin: (user: User, token: string) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('teste@example.com');
  const [password, setPassword] = useState('password');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, email, password, passwordConfirmation);
      onLogin(res.user, res.token);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
    if (mode === 'login') {
      setEmail('');
      setPassword('');
    }
  }

  return (
    <div className="login-wrapper">
      <form className="card login-card" onSubmit={submit}>
        <h1>Gerenciador de Projetos</h1>
        <p className="muted">
          {mode === 'login' ? 'Entre para ver seus projetos e tarefas.' : 'Crie sua conta.'}
        </p>

        {mode === 'register' && (
          <label>
            Nome
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Senha
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {mode === 'register' && (
          <label>
            Confirme a senha
            <input
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              required
            />
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={sending}>
          {sending ? 'Enviando...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
        </button>
        <button type="button" className="link" onClick={switchMode}>
          {mode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tenho conta'}
        </button>
        {mode === 'login' && (
          <p className="muted small-text">
            Usuário de exemplo (depois do seed): teste@example.com / password
          </p>
        )}
      </form>
    </div>
  );
}
