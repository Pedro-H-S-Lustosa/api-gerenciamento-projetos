interface Props {
  page: number;
  lastPage: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, lastPage, onChange }: Props) {
  if (lastPage <= 1) return null;
  return (
    <div className="pagination">
      <button className="secondary small" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>
      <span className="muted">
        Página {page} de {lastPage}
      </span>
      <button
        className="secondary small"
        disabled={page >= lastPage}
        onClick={() => onChange(page + 1)}
      >
        Próxima
      </button>
    </div>
  );
}
