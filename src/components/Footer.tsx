export function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest shadow-[0_-1px_6px_rgba(0,0,0,0.03)] mt-space-xl">
      <div className="max-w-7xl mx-auto px-gutter lg:px-gutter-desktop py-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-secondary text-xl shrink-0">
            lightbulb
          </span>
          <p className="font-body-sm text-on-surface">
            <span className="font-label-md text-secondary">Campus Tip:</span> Split mess rebates
            with roommates before the 10th of every month to preserve UPI buffer.
          </p>
        </div>
        <div className="flex items-center gap-space-md">
          <p className="font-body-sm text-on-surface-variant">
            © 2026 CampusPulse FinTech. Designed for Student Agency.
          </p>
        </div>
      </div>
    </footer>
  );
}
