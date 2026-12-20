import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckIcon, DownloadIcon, UploadIcon } from '../../components/Icons'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../data/products'
import { inr } from '../../lib/format'
import { createMany, getAll, type ProductInput } from '../../lib/store'
import { Badge, Card, PageHeader } from '../ui'

const COLUMNS = [
  'Name', 'Category', 'Price', 'Discount %', 'Sizes', 'Colour', 'Fabric', 'Age range / Fit',
  'Description', 'In stock', 'Featured', 'New arrival', 'Show on site', 'Image',
] as const

const EXAMPLES: (string | number)[][] = [
  ['EXAMPLE – Rose Gold Sharara Set (delete this row)', 'girls', 2499, 20, '4-5 Y, 6-7 Y, 8-9 Y', 'Rose Gold', 'Tissue Organza', '4–9 years', 'Embroidered top with flared sharara and dupatta.', 'Yes', 'No', 'Yes', 'Yes', 'p02.jpg'],
  ['EXAMPLE – Cotton Night Suit (delete this row)', 'ladies', 1099, '', 'S, M, L, XL', 'Blue', 'Cotton', 'Regular fit', 'Soft two-piece night suit.', 'Yes', 'No', 'No', 'Yes', ''],
]

const PLACEHOLDER = '/brand/logo-dark.png'

interface Row {
  line: number
  name: string
  product?: ProductInput
  errors: string[]
  warnings: string[]
}

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v).trim())
const yn = (v: unknown, dflt: boolean) => {
  const s = str(v).toLowerCase()
  if (!s) return dflt
  if (['yes', 'y', 'true', '1'].includes(s)) return true
  if (['no', 'n', 'false', '0'].includes(s)) return false
  return null
}

function category(raw: string): string | null {
  const s = raw.toLowerCase()
  if (s.includes('lad') || s.includes('wom')) return 'ladies'
  if (s.includes('girl')) return 'girls'
  if (s.includes('boy')) return 'boys'
  return null
}

function parse(rows: unknown[][]): Row[] {
  if (!rows.length) return []
  const header = rows[0].map((h) => str(h).toLowerCase())
  const idx = (name: string) => header.indexOf(name.toLowerCase())
  const col = Object.fromEntries(COLUMNS.map((c) => [c, idx(c)])) as Record<(typeof COLUMNS)[number], number>

  const out: Row[] = []
  const taken = new Set<string>(getAll().map((p) => p.code))
  const counters: Record<string, number> = {}

  rows.slice(1).forEach((r, i) => {
    if (r.every((c) => str(c) === '')) return
    const get = (c: (typeof COLUMNS)[number]) => (col[c] >= 0 ? r[col[c]] : '')
    const name = str(get('Name'))
    if (name.toUpperCase().startsWith('EXAMPLE')) return

    const errors: string[] = []
    const warnings: string[] = []
    if (name.length < 3) errors.push('Name is missing')

    const cat = category(str(get('Category')))
    if (!cat) errors.push('Category must be ladies, girls or boys')

    const price = Number(str(get('Price')).replace(/[₹,\s]/g, ''))
    if (!Number.isFinite(price) || price <= 0) errors.push('Price must be a number above 0')
    else if (!Number.isInteger(price)) errors.push('Price must be whole rupees')

    const dRaw = str(get('Discount %')).replace('%', '')
    const discount = dRaw === '' ? 0 : Number(dRaw)
    if (!Number.isInteger(discount) || discount < 0 || discount > 90) errors.push('Discount must be 0–90')

    const sizes = str(get('Sizes')).split(/[,;|]/).map((s) => s.trim()).filter(Boolean)
    if (!sizes.length) errors.push('At least one size is needed')

    const colour = str(get('Colour'))
    if (!colour) errors.push('Colour is missing')

    const description = str(get('Description'))
    if (description.length < 10) errors.push('Description is too short (min 10 characters)')

    const inStock = yn(get('In stock'), true)
    const featured = yn(get('Featured'), false)
    const isNew = yn(get('New arrival'), true)
    let active = yn(get('Show on site'), true)
    if (inStock === null || featured === null || isNew === null || active === null) errors.push('Yes/No columns must contain Yes or No')

    let img = str(get('Image'))
    if (img && !/^(https?:)?\/\//.test(img) && !img.startsWith('/')) img = `/products/${img}`
    if (!img) {
      warnings.push('No photo — imported as hidden until you add one')
      active = false
    }

    let product: ProductInput | undefined
    if (!errors.length && cat) {
      const prefix = { ladies: 'L', girls: 'G', boys: 'B' }[cat]!
      let n = counters[cat] ?? Math.max(0, ...getAll().filter((p) => p.category === cat).map((p) => Number(p.code.split('-')[2]) || 0))
      let code: string
      do {
        n += 1
        code = `RVK-${prefix}-${String(n).padStart(4, '0')}`
      } while (taken.has(code))
      counters[cat] = n
      taken.add(code)
      product = {
        code, name, description, category: cat, price, discountPercent: discount > 0 ? discount : undefined,
        sizes, colour, fabric: str(get('Fabric')) || '—', fit: str(get('Age range / Fit')) || '—',
        images: [img || PLACEHOLDER], inStock: inStock as boolean, featured: featured as boolean, isNew: isNew as boolean, active: active as boolean,
      }
    }
    out.push({ line: i + 2, name: name || '(no name)', product, errors, warnings })
  })
  return out
}

export default function ImportPage() {
  const { user } = useAuth()
  const { toast } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function downloadTemplate() {
    const { default: writeExcelFile } = await import('write-excel-file/browser')
    await writeExcelFile([[...COLUMNS], ...EXAMPLES]).toFile('rivak-products-template.xlsx')
  }

  async function onFile(file?: File) {
    if (!file) return
    setError('')
    setRows(null)
    if (!/\.xlsx$/i.test(file.name)) return setError('Please upload an Excel .xlsx file (use the template above).')
    if (file.size > 5 * 1024 * 1024) return setError('That file is larger than 5 MB.')
    setBusy(true)
    try {
      const { readSheet } = await import('read-excel-file/browser')
      const data = (await readSheet(file)) as unknown[][]
      if (!data.length || !data[0].map((h) => str(h).toLowerCase()).includes('name')) {
        throw new Error('This doesn’t look like the Rivak template — the first row must contain the column headings (Name, Category, Price…).')
      }
      const parsed = parse(data)
      if (!parsed.length) throw new Error('No product rows found in the file.')
      if (parsed.length > 1000) throw new Error('Please import at most 1,000 products at a time.')
      setRows(parsed)
      setFileName(file.name)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const valid = rows?.filter((r) => r.product) ?? []
  const bad = (rows?.length ?? 0) - valid.length
  const catName = (s: string) => CATEGORIES.find((c) => c.slug === s)?.name ?? s

  function doImport() {
    try {
      const n = createMany(valid.map((r) => r.product!), user?.username ?? 'unknown')
      toast(`${n} products imported`)
      navigate('/admin/products')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Import failed.')
    }
  }

  return (
    <>
      <PageHeader title="Excel import" subtitle="Add many products at once from a spreadsheet." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="1 · Download the template" subtitle="Fill it in Excel — one product per row. Delete the two example rows (or leave them, they are skipped).">
          <button onClick={downloadTemplate} className="btn-ghost !py-2.5"><DownloadIcon width={17} height={17} /> Download template (.xlsx)</button>
          <ul className="mt-5 space-y-1.5 text-sm text-ink/60">
            <li>• <strong>Category</strong>: ladies, girls or boys</li>
            <li>• <strong>Sizes</strong>: separate with commas, e.g. <code className="rounded bg-lav-100 px-1.5">4-5 Y, 6-7 Y</code></li>
            <li>• <strong>Image</strong>: the photo’s file name. Rows without one are imported as <em>hidden</em>.</li>
            <li>• Product codes are generated for you.</li>
          </ul>
        </Card>

        <Card title="2 · Upload your file" subtitle="You’ll see a preview and can fix problems before anything is added.">
          <button
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]) }}
            disabled={busy}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-plum-900/20 px-6 py-10 text-sm text-ink/55 transition hover:border-plum-900 hover:bg-lav-50 disabled:opacity-50"
          >
            <UploadIcon width={28} height={28} />
            {busy ? 'Reading file…' : <><strong className="text-plum-900">Choose a file</strong> or drag it here</>}
            <span className="text-xs">.xlsx · up to 5 MB</span>
          </button>
          <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </Card>
      </div>

      {rows && (
        <Card
          title={`3 · Review — ${fileName}`}
          subtitle={`${valid.length} ready to import${bad ? ` · ${bad} with problems (they will be skipped)` : ''}`}
          className="mt-6"
          action={<button onClick={doImport} disabled={!valid.length} className="btn-plum !py-2.5 disabled:opacity-40"><CheckIcon width={17} height={17} /> Import {valid.length} product{valid.length === 1 ? '' : 's'}</button>}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink/45">
                <tr><th className="py-2 pr-3">Row</th><th className="pr-3">Product</th><th className="pr-3">Category</th><th className="pr-3">Price</th><th>Status</th></tr>
              </thead>
              <tbody className="divide-y divide-plum-900/8">
                {rows.map((r) => (
                  <tr key={r.line} className={r.errors.length ? 'bg-red-50/50' : ''}>
                    <td className="py-3 pr-3 text-ink/45">{r.line}</td>
                    <td className="pr-3 font-medium">{r.name}{r.product && <span className="block text-xs font-normal text-ink/40">{r.product.code}</span>}</td>
                    <td className="pr-3">{r.product ? catName(r.product.category) : '—'}</td>
                    <td className="pr-3">{r.product ? inr(r.product.price) : '—'}</td>
                    <td className="py-2">
                      {r.errors.length ? (
                        <div className="space-y-1">{r.errors.map((e) => <Badge key={e} tone="red">{e}</Badge>)}</div>
                      ) : (
                        <div className="space-y-1"><Badge tone="green">Ready</Badge>{r.warnings.map((w) => <span key={w} className="block text-xs text-amber-700">{w}</span>)}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  )
}
