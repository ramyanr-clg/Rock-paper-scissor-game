interface HeaderProps {
  onNewMatch: () => void;
}

export function Header({ onNewMatch }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#arena"
          className="font-display text-xl font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt rounded"
        >
          RoShamBo
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-7 text-sm font-medium text-ink-muted"
        >
          <a
            href="#arena"
            className="whitespace-nowrap shrink-0 py-1 hover:text-ink hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt rounded"
          >
            Arena
          </a>
          <a
            href="#rules"
            className="whitespace-nowrap shrink-0 py-1 hover:text-ink hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt rounded"
          >
            Rules
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 py-1 hover:text-ink hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt rounded"
          >
            History
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewMatch}
            className="px-4 py-2 text-sm font-semibold text-white bg-cobalt rounded-lg hover:bg-cobalt-dark active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            New Match
          </button>
        </div>
      </div>
    </header>
  );
}
