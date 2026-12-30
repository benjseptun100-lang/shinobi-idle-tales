import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './components/auth-provider';
import { ErrorBoundary } from './components/error-boundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
);
