export function LoadingScreen({ label }: { label: string }) {
  return (
    <main className="center-screen" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </main>
  );
}
