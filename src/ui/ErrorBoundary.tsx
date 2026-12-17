import { Component, type ErrorInfo, type ReactNode } from 'react';
import { deleteSlot, getActiveSlot } from '../sim/persist';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Last line of defence: a render error never leaves the player on a blank page.
 * Offers a clean restart (quarantines the active slot) and keeps the rest of storage intact.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erro de renderização:', error, info.componentStack);
  }

  private reset = (): void => {
    try {
      deleteSlot(getActiveSlot());
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <main id="main-content" tabIndex={-1} className="error-screen">
        <article className="letter-sheet">
          <p className="section-eyebrow">Recuperação</p>
          <h1 className="letter-title">Algo correu mal neste gabinete.</h1>
          <p className="letter-body-p">
            O jogo encontrou um erro inesperado. O progresso guardado pode estar danificado; podes recomeçar do prólogo
            sem perder as definições.
          </p>
          <div className="letter-actions">
            <button type="button" className="btn-primary btn-large" onClick={this.reset}>
              Limpar partida e recomeçar
            </button>
          </div>
        </article>
      </main>
    );
  }
}
