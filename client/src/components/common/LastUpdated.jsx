export default function LastUpdated({ value = new Date() }) {
  const date = value instanceof Date ? value : new Date(value);
  return <time dateTime={date.toISOString()}>{date.toLocaleDateString()}</time>;
}
