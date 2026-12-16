export type FieldErrors = Record<string, string | undefined>;
export class FormError extends Error {
  constructor(public fields: FieldErrors) {
    super('Проверьте заполнение полей');
  }
}
export function validateFields(fields: FieldErrors) {
  if (Object.values(fields).some(Boolean)) throw new FormError(fields);
}
export const required = (value: string, message = 'Заполните поле') =>
  value.trim() ? undefined : message;
export const emailError = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Введите корректную почту';
export const passwordError = (value: string) =>
  value.length >= 12 ? undefined : 'Не менее 12 символов';
