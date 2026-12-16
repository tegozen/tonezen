export function formatTime(seconds: number): string {
  const value = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor(value / 60) % 60;
  const rest = value % 60;
  return (
    (hours ? hours + ':' : '') +
    (hours ? String(minutes).padStart(2, '0') : minutes) +
    ':' +
    String(rest).padStart(2, '0')
  );
}
