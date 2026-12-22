/** Hidden from people and assistive tech, but ordinary form-filling bots fill it. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <div aria-hidden="true" className="absolute -left-[10000px] top-0 h-px w-px overflow-hidden">
    <label>Website<input name="website" value={value} onChange={(e) => onChange(e.target.value)} tabIndex={-1} autoComplete="off" /></label>
  </div>;
}
