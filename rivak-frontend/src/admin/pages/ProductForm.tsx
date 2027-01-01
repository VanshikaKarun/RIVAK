import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExternalIcon, ImageIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import PriceTag from '../../components/PriceTag'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../data/products'
import { inr, salePrice } from '../../lib/format'
import { resizeImage } from '../../lib/image'
import { bulkAction, createProduct, updateProduct, uploadImage, useProducts, type ProductInput } from '../../lib/store'
import { mediaUrl } from '../../lib/http'
import type { Product } from '../../types'
import { Card, ConfirmDialog, Field, inputCls, PageHeader, Toggle } from '../ui'

const LEAVES = CATEGORIES.filter((c) => !CATEGORIES.some((x) => x.parent === c.slug))
const KIDS_SIZES = ['2-3 Y', '3-4 Y', '4-5 Y', '5-6 Y', '6-7 Y', '8-9 Y', '10-11 Y', '12-13 Y']
const LADIES_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'Free Size']
const MAX_IMAGES = 8

interface Draft {
  name: string
  category: string
  code: string
  description: string
  price: string
  discount: string
  sizes: string[]
  colour: string
  fabric: string
  fit: string
  images: string[]
  inStock: boolean
  active: boolean
  featured: boolean
  isNew: boolean
}

const blank = (): Draft => ({
  name: '', category: 'girls', code: '', description: '', price: '', discount: '', sizes: [], colour: '', fabric: '', fit: '',
  images: [], inStock: true, active: true, featured: false, isNew: true,
})

type Errors = Partial<Record<keyof Draft, string>>

function validate(d: Draft): Errors {
  const e: Errors = {}
  if (d.name.trim().length < 3) e.name = 'Enter a product name (at least 3 characters).'
  if (d.description.trim().length < 10) e.description = 'Add a short description (at least 10 characters).'
  const price = Number(d.price)
  if (!d.price || !Number.isFinite(price) || price <= 0) e.price = 'Enter a price greater than 0.'
  else if (!Number.isInteger(price)) e.price = 'Use whole rupees (no decimals).'
  if (d.discount !== '') {
    const n = Number(d.discount)
    if (!Number.isInteger(n) || n < 0 || n > 90) e.discount = 'Discount must be a whole number from 0 to 90.'
  }
  if (d.sizes.length === 0) e.sizes = 'Select at least one size.'
  if (!d.colour.trim()) e.colour = 'Enter the colour.'
  if (d.images.length === 0) e.images = 'Add at least one photo.'
  return e
}

export default function ProductForm() {
  const { code: param } = useParams()
  const editing = !!param && param !== 'new'
  const { products: all, loaded } = useProducts()
  const existing = editing ? all.find((p) => p.code === param) : undefined

  if (editing && !loaded && !existing) return <p className="p-10 text-center text-sm text-ink/40" role="status">Loading…</p>
  if (editing && !existing) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-plum-900/10 bg-white p-10 text-center">
        <p className="text-lg font-semibold text-plum-900">Product not found</p>
        <p className="mt-2 text-sm text-ink/55">It may have been deleted.</p>
        <Link to="/admin/products" className="btn-plum mt-6 !py-2.5">Back to products</Link>
      </div>
    )
  }
  return <Form key={param} existing={existing} />
}

function Form({ existing }: { existing?: Product }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useApp()
  const isAdmin = user?.role === 'ADMIN'
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const initial = useMemo<Draft>(
    () =>
      existing
        ? {
            name: existing.name, category: existing.category, code: existing.code, description: existing.description,
            price: String(existing.price), discount: existing.discountPercent ? String(existing.discountPercent) : '',
            sizes: existing.sizes, colour: existing.colour, fabric: existing.fabric, fit: existing.fit, images: existing.images,
            inStock: existing.inStock, active: existing.active, featured: existing.featured, isNew: existing.isNew,
          }
        : blank(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [d, setD] = useState<Draft>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploadErr, setUploadErr] = useState('')
  const [saveErr, setSaveErr] = useState('')
  const [customSize, setCustomSize] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saved, setSaved] = useState(false)

  const dirty = !saved && JSON.stringify(d) !== JSON.stringify(initial)

  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  // always points at the latest draft, so async work (photo processing) never overwrites newer edits
  const latest = useRef(d)
  latest.current = d

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    const next = { ...latest.current, [k]: v }
    latest.current = next
    setD(next)
    if (submitted) setErrors(validate(next))
  }

  const presets = d.category === 'ladies' ? LADIES_SIZES : KIDS_SIZES
  const toggleSize = (s: string) => set('sizes', d.sizes.includes(s) ? d.sizes.filter((x) => x !== s) : [...d.sizes, s])
  function addCustomSize() {
    const s = customSize.trim()
    if (s && !d.sizes.includes(s)) set('sizes', [...d.sizes, s])
    setCustomSize('')
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    setUploadErr('')
    setBusy(true)
    const room = MAX_IMAGES - latest.current.images.length
    const list = Array.from(files).slice(0, room)
    const added: string[] = []
    const problems: string[] = []
    for (const f of list) {
      try {
        added.push(mediaUrl(await uploadImage(await resizeImage(f))))
      } catch (e) {
        problems.push(e instanceof Error ? e.message : `Could not read ${f.name}`)
      }
    }
    if (files.length > room) problems.push(`Only ${MAX_IMAGES} photos per product — extra files were skipped.`)
    if (added.length) set('images', [...latest.current.images, ...added])
    setUploadErr(problems.join(' '))
    setBusy(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const moveImg = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= d.images.length) return
    const next = [...d.images]
    ;[next[i], next[j]] = [next[j], next[i]]
    set('images', next)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaveErr('')
    setSubmitted(true)
    const errs = validate(d)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const discount = d.discount === '' ? 0 : Number(d.discount)
    const payload: ProductInput = {
      name: d.name.trim(),
      description: d.description.trim(),
      category: d.category,
      price: Number(d.price),
      discountPercent: discount > 0 ? discount : undefined,
      sizes: d.sizes,
      colour: d.colour.trim(),
      fabric: d.fabric.trim() || '—',
      fit: d.fit.trim() || '—',
      images: d.images,
      inStock: d.inStock,
      featured: d.featured,
      isNew: d.isNew,
      active: d.active,
    }
    setSaving(true)
    try {
      if (existing) await updateProduct(existing.code, payload)
      else await createProduct(payload)
      setSaved(true)
      toast(existing ? 'Changes saved' : 'Product added')
      navigate('/admin/products')
    } catch (err) {
      setSaveErr(err instanceof Error ? err.message : 'Could not save.')
      setSaving(false)
    }
  }

  const price = Number(d.price) || 0
  const disc = Number(d.discount) || 0
  const preview = { price, discountPercent: disc > 0 && disc <= 90 ? disc : undefined }
  const err = (k: keyof Draft) => (errors[k] ? { 'data-invalid': true } : {})

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title={existing ? 'Edit product' : 'Add product'}
        subtitle={existing ? `${existing.code}${existing.updatedBy ? ` · last updated by ${existing.updatedBy}` : ''}` : 'Fill in the details — the preview updates as you type.'}
        actions={
          <>
            {existing && existing.active && (
              <a href={`/product/${existing.code}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5"><ExternalIcon width={16} height={16} /> View on site</a>
            )}
            {existing && isAdmin && <button type="button" onClick={() => setConfirmDelete(true)} className="btn border border-red-200 !py-2.5 text-red-600 hover:bg-red-50"><TrashIcon width={16} height={16} /> Delete</button>}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-6">
          <Card title="Basic information">
            <div className="space-y-5">
              <div {...err('name')}>
                <Field label="Product name" required htmlFor="name" error={errors.name}>
                  <input id="name" value={d.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Lavender Embroidered Sharara Set" className={inputCls} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Category" required htmlFor="cat">
                  <select id="cat" value={d.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
                    {LEAVES.map((c) => <option key={c.slug} value={c.slug}>{c.parent ? `Kids · ${c.name}` : c.name}</option>)}
                  </select>
                </Field>
                <Field label="Product code" htmlFor="code" hint={existing ? 'Codes can’t be changed after creation.' : 'Generated automatically from the category.'}>
                  <input id="code" value={d.code} placeholder="Assigned when saved" readOnly className={inputCls} />
                </Field>
              </div>
              <div {...err('description')}>
                <Field label="Description" required htmlFor="desc" error={errors.description} hint={`${d.description.length} characters`}>
                  <textarea id="desc" rows={4} value={d.description} onChange={(e) => set('description', e.target.value)} placeholder="Fabric feel, occasion, styling notes…" className={inputCls} />
                </Field>
              </div>
            </div>
          </Card>

          <Card title="Pricing" subtitle="Enter the MRP. If you add a discount, the website shows the old price struck through, the % off and the new price.">
            <div className="grid gap-5 sm:grid-cols-2">
              <div {...err('price')}>
                <Field label="Price (MRP) in ₹" required htmlFor="price" error={errors.price}>
                  <input id="price" inputMode="numeric" value={d.price} onChange={(e) => set('price', e.target.value.replace(/[^\d.]/g, ''))} placeholder="2499" className={inputCls} />
                </Field>
              </div>
              <div {...err('discount')}>
                <Field label="Discount %" htmlFor="disc" error={errors.discount} hint="Leave empty for no discount.">
                  <input id="disc" inputMode="numeric" value={d.discount} onChange={(e) => set('discount', e.target.value.replace(/\D/g, ''))} placeholder="0" className={inputCls} />
                </Field>
              </div>
            </div>
            {price > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl bg-lav-100 px-5 py-4 text-sm">
                <span className="text-ink/60">Customers will pay</span>
                <PriceTag product={preview} size="lg" />
                {preview.discountPercent ? <span className="text-gold-600">Saves {inr(price - salePrice(preview))}</span> : null}
              </div>
            )}
          </Card>

          <Card title="Sizes &amp; details">
            <div className="space-y-5">
              <div {...err('sizes')}>
                <Field label="Available sizes" required error={errors.sizes}>
                  <div className="flex flex-wrap gap-2">
                    {presets.map((s) => (
                      <button type="button" key={s} onClick={() => toggleSize(s)} aria-pressed={d.sizes.includes(s)} className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${d.sizes.includes(s) ? 'border-plum-900 bg-plum-900 text-white' : 'border-plum-900/15 bg-white hover:border-plum-900'}`}>{s}</button>
                    ))}
                    {d.sizes.filter((s) => !presets.includes(s)).map((s) => (
                      <button type="button" key={s} onClick={() => toggleSize(s)} className="inline-flex items-center gap-1.5 rounded-lg border border-plum-900 bg-plum-900 px-3.5 py-2 text-sm font-medium text-white">{s} <CloseIcon width={13} height={13} /></button>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input value={customSize} onChange={(e) => setCustomSize(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize() } }} placeholder="Add another size…" aria-label="Custom size" className={inputCls + ' max-w-48'} />
                    <button type="button" onClick={addCustomSize} className="btn-ghost !px-4 !py-2.5"><PlusIcon width={16} height={16} /> Add</button>
                  </div>
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                <div {...err('colour')}>
                  <Field label="Colour" required htmlFor="colour" error={errors.colour}>
                    <input id="colour" value={d.colour} onChange={(e) => set('colour', e.target.value)} placeholder="Lavender" className={inputCls} />
                  </Field>
                </div>
                <Field label="Fabric" htmlFor="fabric">
                  <input id="fabric" value={d.fabric === '—' ? '' : d.fabric} onChange={(e) => set('fabric', e.target.value)} placeholder="Cotton silk" className={inputCls} />
                </Field>
                <Field label={d.category === 'ladies' ? 'Fit' : 'Age range'} htmlFor="fit">
                  <input id="fit" value={d.fit === '—' ? '' : d.fit} onChange={(e) => set('fit', e.target.value)} placeholder={d.category === 'ladies' ? 'Regular fit' : '4–11 years'} className={inputCls} />
                </Field>
              </div>
            </div>
          </Card>

          <Card title="Photos" subtitle={`The first photo is the cover. Up to ${MAX_IMAGES} photos; they’re resized automatically.`}>
            <div {...err('images')}>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {d.images.map((src, i) => (
                  <div key={src.slice(-40) + i} className="group relative overflow-hidden rounded-xl border border-plum-900/10 bg-lav-50">
                    <img src={src} alt={`Photo ${i + 1}`} className="aspect-[4/5] w-full object-cover object-top" />
                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-plum-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold-300">Cover</span>}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-1.5 text-white">
                      <button type="button" disabled={i === 0} onClick={() => moveImg(i, -1)} aria-label="Move earlier" className="rounded-full p-1.5 hover:bg-white/20 disabled:opacity-30"><ChevronLeftIcon width={16} height={16} /></button>
                      <button type="button" onClick={() => set('images', d.images.filter((_, k) => k !== i))} aria-label="Remove photo" className="rounded-full p-1.5 hover:bg-red-500"><TrashIcon width={16} height={16} /></button>
                      <button type="button" disabled={i === d.images.length - 1} onClick={() => moveImg(i, 1)} aria-label="Move later" className="rounded-full p-1.5 hover:bg-white/20 disabled:opacity-30"><ChevronRightIcon width={16} height={16} /></button>
                    </div>
                  </div>
                ))}
                {d.images.length < MAX_IMAGES && (
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-plum-900/20 text-sm text-ink/55 transition hover:border-plum-900 hover:bg-lav-50 disabled:opacity-50">
                    <ImageIcon width={26} height={26} />
                    {busy ? 'Processing…' : 'Add photos'}
                  </button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
              {errors.images && <p className="mt-3 text-xs text-red-600">{errors.images}</p>}
              {uploadErr && <p role="alert" className="mt-3 text-xs text-red-600">{uploadErr}</p>}
            </div>
          </Card>
        </div>

        {/* side column */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Card title="Status">
            <div className="space-y-4">
              {([
                ['inStock', 'In stock', 'Turn off to show “Sold out”.'],
                ['active', 'Show on website', 'Hide it without deleting.'],
                ['featured', 'Featured', 'Home page carousel (up to 10).'],
                ['isNew', 'New arrival', 'Shows the New tag.'],
              ] as const).map(([k, l, h]) => (
                <div key={k} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-plum-900">{l}</p>
                    <p className="text-xs text-ink/50">{h}</p>
                  </div>
                  <Toggle label={l} checked={d[k]} onChange={(v) => set(k, v)} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Preview">
            <div className="mx-auto max-w-[14rem]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-lav-100">
                {d.images[0] ? <img src={d.images[0]} alt="" className={`h-full w-full object-cover object-top ${d.inStock ? '' : 'opacity-60 saturate-50'}`} /> : <div className="flex h-full items-center justify-center text-sm text-ink/35">No photo yet</div>}
                {preview.discountPercent && <span className="absolute left-2.5 top-2.5 rounded-full bg-plum-900 px-2.5 py-1 text-[11px] font-medium text-gold-300">{preview.discountPercent}% OFF</span>}
                {!d.inStock && <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-plum-900">Sold out</span>}
              </div>
              <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-ink/45">{d.colour || 'Colour'} · {d.sizes.length} sizes</p>
              <p className="line-clamp-2 text-[15px] font-medium leading-snug">{d.name || 'Product name'}</p>
              <div className="mt-1"><PriceTag product={preview.price ? preview : { price: 0 }} /></div>
              {!d.active && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Hidden — not shown on the website.</p>}
            </div>
          </Card>

          {saveErr && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{saveErr}</p>}
          {submitted && Object.keys(errors).length > 0 && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Please fix the highlighted fields.</p>}

          <div className="sticky bottom-3 z-10 flex gap-3 rounded-2xl bg-white/90 p-3 shadow-lg ring-1 ring-plum-900/10 backdrop-blur lg:static lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0">
            <Link to="/admin/products" onClick={(e) => { if (dirty && !confirm('Discard your unsaved changes?')) e.preventDefault() }} className="btn-ghost flex-1 !py-3">Cancel</Link>
            <button type="submit" disabled={saving || busy} className="btn-plum flex-[2] !py-3 disabled:opacity-60">{existing ? 'Save changes' : 'Add product'}</button>
          </div>
          {dirty && <p className="text-center text-xs text-amber-700">You have unsaved changes.</p>}
        </aside>
      </div>

      {confirmDelete && existing && (
        <ConfirmDialog
          title="Delete this product?"
          body={<>“{existing.name}” will be permanently removed. To keep it but take it off the website, switch off <strong>Show on website</strong> instead.</>}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setConfirmDelete(false)
            try {
              await bulkAction([existing.code], 'DELETE')
              setSaved(true)
              toast('Product deleted')
              navigate('/admin/products')
            } catch (err) {
              setSaveErr(err instanceof Error ? err.message : 'Could not delete.')
            }
          }}
        />
      )}
    </form>
  )
}
