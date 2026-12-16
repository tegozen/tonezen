import { useMutation, useQueryClient } from '@tanstack/react-query';
import { showToast } from '../toast/manager';
import { FormError } from './fieldErrors';
import type { FieldErrors } from './fieldErrors';
import { errorMessage } from './errorMessage';
export function useAction(
  options: { onFieldError?: (fields: FieldErrors) => void; invalidate?: boolean } = {},
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (action: () => Promise<unknown>) => {
      await action();
    },
    onError: (error) => {
      if (error instanceof FormError && options.onFieldError) options.onFieldError(error.fields);
      else showToast({ message: errorMessage(error), tone: 'error' });
    },
    onSuccess: () => (options.invalidate === false ? undefined : client.invalidateQueries()),
  });
}
