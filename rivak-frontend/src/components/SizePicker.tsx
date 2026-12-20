export default function SizePicker({
  sizes,
  value,
  onChange,
}: {
  sizes: string[]
  value: string
  onChange: (s: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
      {sizes.map((s) => {
        const on = s === value
        return (
          <button
            key={s}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(on ? '' : s)}
            className={`min-w-[3.6rem] rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              on
                ? 'border-plum-900 bg-plum-900 text-white shadow-md shadow-plum-900/20'
                : 'border-plum-900/15 bg-white text-ink hover:border-plum-900'
            }`}
          >
            {s}
          </button>
        )
      })}
    </div>
  )
}
