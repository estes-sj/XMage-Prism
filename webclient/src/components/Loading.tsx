/** A spinning ring with what is happening, for the waits between a click and the next screen. */
export function Loading({ label, detail, overlay }: { label: string; detail?: string; overlay?: boolean }) {
  return (
    <div className={overlay ? 'loading-veil' : 'loading-block'} role="status" aria-live="polite" data-testid="loading">
      <span className="loading-ring" aria-hidden="true" />
      <span className="loading-label">{label}</span>
      {detail && <span className="loading-detail">{detail}</span>}
    </div>
  )
}

/** the ring alone, to sit inside a button */
export const Spinner = () => <span className="loading-ring small" aria-hidden="true" />
