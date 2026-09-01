
export default function Feedback({ state, children }) {
  const stateClass = state ? ` is-${state}` : '';

  return <div className={`feedback${stateClass}`}>{children}</div>;
}
