interface FieldMeta {
  isTouched: boolean;
  isValid: boolean;
  errors: ReadonlyArray<{ message?: string } | undefined>;
}

interface FieldMessageProps {
  id: string;
  meta: FieldMeta;
  description: string;
  warning?: string | undefined;
}

export const showError = (meta: FieldMeta) => meta.isTouched && !meta.isValid;

export function FieldMessage({
  id,
  meta,
  description,
  warning,
}: FieldMessageProps) {
  const error = showError(meta) ? meta.errors[0]?.message : undefined;
  const problem = error ?? warning;
  const color = error
    ? 'text-red-500'
    : warning
      ? 'text-amber-600'
      : 'text-gray-500';

  return (
    <p id={id} aria-live="polite" className={`text-xs ${color}`}>
      <span
        key={problem ?? 'description'}
        className={`inline-block ${problem ? 'motion-safe:animate-shake' : ''}`}
      >
        {problem ?? description}
      </span>
    </p>
  );
}
