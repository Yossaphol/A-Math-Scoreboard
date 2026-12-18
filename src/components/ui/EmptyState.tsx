export function EmptyState({
  title,
  description,
  action,
  image,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  image?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/40 p-10 text-center">
      {image && <div className="mb-4 flex justify-center">{image}</div>}
      <p className="text-sm font-medium text-neutral-700">{title}</p>
      {description && <p className="mt-1 text-xs text-neutral-500">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
