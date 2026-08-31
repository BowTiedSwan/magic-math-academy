import React from 'react';
import { useHashRoute } from './routes.js';
import { useMMA } from './engine.js';

export default function App() {
  useMMA();
  const route = useHashRoute();
  return (
    <>
      <div className="sky" aria-hidden="true">
        <span className="star star-a"></span>
        <span className="star star-b"></span>
        <span className="star star-c"></span>
        <span className="star star-d"></span>
        <span className="star star-e"></span>
        <span className="star star-f"></span>
      </div>
      <main className="app-shell" aria-live="polite">
        <section className="screen">
          <div className="card">
            <p className="kicker">Magic Math Academy</p>
            <h1>React port scaffold</h1>
            <p className="subtitle">Route: {route}</p>
          </div>
        </section>
      </main>
    </>
  );
}
