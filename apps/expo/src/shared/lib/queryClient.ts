import { showToast } from '../toast/manager';
import { errorMessage } from './errorMessage';
import { QueryClient, QueryCache } from '@tanstack/react-query';
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      showToast({ message: errorMessage(error), tone: 'error' });
    },
  }),
  defaultOptions: {
    queries: { retry: false, networkMode: 'always', staleTime: Infinity },
    mutations: { retry: false, networkMode: 'always' },
  },
});
