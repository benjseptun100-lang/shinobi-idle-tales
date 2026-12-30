import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/src/components/ui/button';

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
          <div className="max-w-md w-full rounded-xl border border-border bg-card p-6 grid gap-4 text-center">
            <h1 className="font-display text-2xl text-primary">Interruption temporaire</h1>
            <p className="text-sm text-muted-foreground">
              Votre progression locale reste en sécurité. Vous pouvez recharger l’application pour
              reprendre votre aventure.
            </p>
            <Button onClick={() => window.location.reload()}>Recharger le jeu</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
