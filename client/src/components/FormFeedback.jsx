export function FormError({ message }) {
  if (!message) return null;
  return <p className="text-sm text-danger" role="alert" aria-live="assertive">{message}</p>;
}

export function FormSuccess({ message }) {
  if (!message) return null;
  return <p className="text-sm text-success" role="status" aria-live="polite">{message}</p>;
}
