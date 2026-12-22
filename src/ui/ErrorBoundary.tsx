import { Component, type ErrorInfo, type ReactNode } from 'react';
import { deleteRecoverySave, type RecoveryTarget } from '../sim/persist';
import { telemetryErrorDetails, track } from '../devTelemetry';

interface Props {
  children: ReactNode;
  resetTarget?: RecoveryTarget;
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
    track('error_boundary', { ...telemetryErrorDetails(error), componentStack: info.componentStack });
  }

  private reload = (): void => {
    track('error_boundary_reload');
    window.location.reload();
  };

  private reset = (): void => {
    const target = this.props.resetTarget;
    track('error_boundary_reset', { mode: target?.mode ?? 'unavailable' });
    try {
      if (target) deleteRecoverySave(target);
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
            O jogo encontrou um erro inesperado. Podes recarregar e tentar recuperar a partida guardada; essa opção não apaga o save.
          </p>
          <div className="letter-actions">
            <button type="button" className="btn-primary btn-large" onClick={this.reload}>
              Tentar recuperar a partida
            </button>
            {this.props.resetTarget && (
              <button type="button" className="btn-secondary btn-large" onClick={this.reset}>
                Limpar partida e recomeçar
              </button>
            )}
          </div>
        </article>
      </main>
    );
  }
}
