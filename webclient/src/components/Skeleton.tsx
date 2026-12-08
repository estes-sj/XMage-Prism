/** A grey bar that shimmers where text is on its way, so a list still loading never looks empty. */
export const Skel = ({ w = '70%' }: { w?: string }) => <span className="skel" style={{ width: w }} aria-hidden="true" />

/** a few shimmering rows for a table whose first answer has not come */
export function SkeletonRows({ cols, rows = 3 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} className="skel-row" aria-hidden="true">
          {Array.from({ length: cols }, (_, c) => (
            <td key={c}>
              <Skel w={c === 0 ? '80%' : `${40 + ((r * 7 + c * 13) % 40)}%`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}
