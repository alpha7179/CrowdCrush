export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs text-muted">
      {tags.map((t, i) => (
        <li key={t} className="flex gap-2">
          {i > 0 && (
            <span aria-hidden="true" className="text-line">
              /
            </span>
          )}
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
