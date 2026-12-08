export default function AuthShell({ title, sub, footer, children }) {
  return (
    <main className="grid min-h-[calc(100vh-57px)] place-items-center px-5 py-10">
      <div className="w-full max-w-md animate-rise rounded-3xl border border-white/10 bg-dusk/70 p-7 shadow-2xl backdrop-blur sm:p-9">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-paper/60">{sub}</p>
        <div className="mt-7 space-y-4">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-paper/60">{footer}</p>}
      </div>
    </main>
  );
}

export const FormError = ({ children }) =>
  children ? (
    <p role="alert" className="animate-rise rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-200">
      {children}
    </p>
  ) : null;
