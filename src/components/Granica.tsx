import { Component, type ReactNode } from 'react';

/** Gdy dociągana część się nie pobierze (np. zniknął internet), reszta strony zostaje, a tu jest komunikat. */
export class Granica extends Component<{ children: ReactNode; className?: string }, { blad: boolean }> {
  state = { blad: false };
  static getDerivedStateFromError() { return { blad: true }; }
  render() {
    if (!this.state.blad) return this.props.children;
    return (
      <div className={this.props.className ?? 'card'} role="alert">
        <p>Nie udało się wczytać tej części. Sprawdź internet i spróbuj ponownie.</p>
        <button type="button" className="btn btn-ghost" onClick={() => location.reload()}>Odśwież stronę</button>
      </div>
    );
  }
}
