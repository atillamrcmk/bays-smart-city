// Top bar with page title and context text.
export default function Header({ title, description }) {
  return (
    <header className="mb-6 border-b border-slate-200 pb-4">
      <h1 className="text-2xl font-semibold text-slate-800">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
    </header>
  );
}
