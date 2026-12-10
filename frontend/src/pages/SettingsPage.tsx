import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import type { Gender, ProfileInput, User } from '../types';
import { GENDER_LABELS } from '../types';
import Avatar from '../components/Avatar';

interface Props {
  user: User;
  onChange: (user: User) => void;
}

export default function SettingsPage({ user, onChange }: Props) {
  const [input, setInput] = useState<ProfileInput>({
    name: user.name,
    email: user.email,
    birth_date: user.birth_date ?? '',
    gender: user.gender,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const today = new Date().toISOString().slice(0, 10);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await api.updateProfile({ ...input, birth_date: input.birth_date || null });
      onChange(res.data);
      setSuccess('Dados salvos com sucesso!');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function changeAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setSuccess('');
    setUploading(true);
    try {
      const res = await api.uploadAvatar(file);
      onChange(res.data);
      setSuccess('Foto atualizada!');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function removeAvatar() {
    setError('');
    setSuccess('');
    try {
      const res = await api.deleteAvatar();
      onChange(res.data);
      setSuccess('Foto removida.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Configurações</h1>
      </div>

      <div className="card settings">
        <div className="avatar-section">
          <Avatar user={user} size={96} />
          <div>
            <h2>{user.name}</h2>
            <p className="muted">{user.email}</p>
            <div className="actions">
              <button
                type="button"
                className="secondary small"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Enviando...' : user.avatar_url ? 'Trocar foto' : 'Enviar foto'}
              </button>
              {user.avatar_url && (
                <button type="button" className="danger small" onClick={removeAvatar}>
                  Remover foto
                </button>
              )}
            </div>
            <p className="muted small-text">JPG, PNG ou WEBP de até 2 MB.</p>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={changeAvatar}
            />
          </div>
        </div>

        <form onSubmit={save}>
          <label>
            Nome
            <input
              value={input.name}
              onChange={(e) => setInput({ ...input, name: e.target.value })}
              required
            />
          </label>
          <label>
            E-mail
            <input
              type="email"
              value={input.email}
              onChange={(e) => setInput({ ...input, email: e.target.value })}
              required
            />
          </label>
          <div className="row">
            <label>
              Data de nascimento
              <input
                type="date"
                max={today}
                value={input.birth_date ?? ''}
                onChange={(e) => setInput({ ...input, birth_date: e.target.value })}
              />
            </label>
            <label>
              Gênero
              <select
                value={input.gender ?? ''}
                onChange={(e) =>
                  setInput({ ...input, gender: (e.target.value || null) as Gender | null })
                }
              >
                <option value="">Não informado</option>
                {Object.entries(GENDER_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}

          <div className="actions end">
            <button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
