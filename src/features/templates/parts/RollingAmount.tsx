'use client';

/** Remounts on a new value so the total rolls once, only after a user edit. */
export function RollingAmount({ text }: { text: string }) {
  return (
    <span key={text} className="if-roll">
      {text}
    </span>
  );
}
