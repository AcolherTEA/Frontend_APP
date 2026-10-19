import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './styles.css';
// Mesmos padrões do plugin vue-query do sstech: sem nova tentativa em 401 e sem recarregar ao focar a janela.
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30000, gcTime: 1000 * 60 * 5, retry: (failureCount, error) => (error as { status?: number }).status !== 401 && failureCount < 1, refetchOnWindowFocus: false } } });
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={queryClient}><App /></QueryClientProvider></React.StrictMode>);
