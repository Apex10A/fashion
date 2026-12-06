type Props = {
  index: number;
  total: number;
  onStep: (direction: 1 | -1) => void;
};

const pad = (value: number) => String(value).padStart(2, "0");

const buttonClass =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-ink/25 transition-colors hover:border-ink aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:border-ink/25";

export function Counter({ index, total, onStep }: Props) {
  return (
    <div className="flex items-center gap-3">
      {/* aria-disabled keeps keyboard focus on the button at the ends of the rail. */}
      <button
        type="button"
        aria-label="Previous outfit"
        aria-disabled={index === 0}
        onClick={() => onStep(-1)}
        className={buttonClass}
      >
        <Arrow className="rotate-180" />
      </button>
      <p className="min-w-16 text-center text-sm tabular-nums">
        {pad(index + 1)} <span className="text-ink-soft">/ {pad(total)}</span>
      </p>
      <button
        type="button"
        aria-label="Next outfit"
        aria-disabled={index === total - 1}
        onClick={() => onStep(1)}
        className={buttonClass}
      >
        <Arrow />
      </button>
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`size-4 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}
