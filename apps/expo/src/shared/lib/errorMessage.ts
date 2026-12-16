export function errorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return /[А-Яа-яЁё]/.test(message)
    ? message
    : 'Не удалось выполнить действие. Проверьте подключение и повторите попытку.';
}
