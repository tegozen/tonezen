import { useState } from 'react';
import { useAction } from './useAction';
import type { FieldErrors } from './fieldErrors';
export function useFormAction() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const action = useAction({ onFieldError: setErrors });
  return {
    ...action,
    mutate: (run: () => Promise<unknown>) => {
      setErrors({});
      action.mutate(run);
    },
    errors,
    clearField: (field: string) => setErrors((previous) => ({ ...previous, [field]: undefined })),
    clearErrors: () => setErrors({}),
  };
}
