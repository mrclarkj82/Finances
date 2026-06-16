export function LoadingScreen({ message }: { message: string }) {
  return (
    <main className="full-page-status">
      <section className="status-panel" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>{message}</p>
      </section>
    </main>
  );
}
