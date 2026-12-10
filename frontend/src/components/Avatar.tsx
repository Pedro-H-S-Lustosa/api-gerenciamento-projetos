import type { User } from '../types';

interface Props {
  user: Pick<User, 'name' | 'avatar_url'>;
  size?: number;
}

/** Pega as iniciais do nome: "Pedro Lustosa" -> "PL" */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/** Ícone do usuário: mostra a foto, ou as iniciais se não houver foto */
export default function Avatar({ user, size = 36 }: Props) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (user.avatar_url) {
    return <img className="avatar" src={user.avatar_url} alt={user.name} style={style} />;
  }
  return (
    <span className="avatar initials" style={style} aria-label={user.name}>
      {initials(user.name)}
    </span>
  );
}
