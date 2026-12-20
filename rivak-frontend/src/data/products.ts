import type { Category, Product } from '../types'

/**
 * SAMPLE DATA ONLY — names, prices, sizes and descriptions are invented so the
 * site can be demonstrated. The real catalog will come from the backend
 * (managed through the admin panel / Excel import).
 */

export const CATEGORIES: Category[] = [
  {
    slug: 'ladies',
    name: 'Ladies',
    blurb: 'Night suits, kurta sets and everyday comfort for her.',
    image: '/products/p31.jpg',
  },
  {
    slug: 'kids',
    name: 'Kids',
    blurb: 'Festive and everyday outfits for girls and boys.',
    image: '/products/p02.jpg',
  },
  {
    slug: 'girls',
    name: 'Girls',
    parent: 'kids',
    blurb: 'Sharara sets, lehengas, frocks and co-ords for little princesses.',
    image: '/products/p04.jpg',
  },
  {
    slug: 'boys',
    name: 'Boys',
    parent: 'kids',
    blurb: 'Jacket sets, tees, cargos and festive wear for young gentlemen.',
    image: '/products/p16.jpg',
  },
]

const SIZE_SETS = {
  girlsBig: ['6-7 Y', '8-9 Y', '10-11 Y', '12-13 Y'],
  girlsSmall: ['2-3 Y', '4-5 Y', '6-7 Y', '8-9 Y'],
  boysFest: ['4-5 Y', '6-7 Y', '8-9 Y', '10-11 Y'],
  boys: ['2-3 Y', '3-4 Y', '4-5 Y', '5-6 Y', '6-7 Y'],
  ladies: ['S', 'M', 'L', 'XL', 'XXL'],
  free: ['Free Size'],
} as const

type SizeKey = keyof typeof SIZE_SETS
type Cat = 'ladies' | 'girls' | 'boys'

// flags: N = new arrival, F = featured, X = out of stock
// [image#, category, name, MRP, discount%, colour, fabric, sizes, flags, description]
type Seed = [number, Cat, string, number, number, string, string, SizeKey, string, string]

const SEEDS: Seed[] = [
  [1, 'girls', 'Teal Embroidered Dhoti Kurta Set with Dupatta', 2199, 15, 'Teal', 'Cotton Silk', 'girlsBig', 'NF', 'A festive sleeveless kurta with delicate sequin work, paired with comfortable dhoti pants and a net dupatta.'],
  [2, 'girls', 'Lavender Embroidered Sharara Set', 2899, 20, 'Lavender', 'Tissue Organza', 'girlsBig', 'NF', 'A shimmering lavender top with paisley embroidery, flared sharara pants and a sheer dupatta — made for celebrations.'],
  [3, 'girls', 'Rust Anarkali Kurta Palazzo Set', 2499, 0, 'Rust', 'Rayon', 'girlsBig', 'F', 'Flowy anarkali kurta with gota lace detailing, matching palazzo and a printed dupatta.'],
  [4, 'girls', 'Orchid Embellished Lehenga Choli', 3499, 25, 'Orchid Pink', 'Silk Blend', 'girlsBig', 'NF', 'A showstopping lehenga with floral thread work and a cropped embroidered choli for weddings and festive evenings.'],
  [5, 'girls', 'Chocolate Tassel Co-ord Set', 1599, 0, 'Chocolate Brown', 'Corduroy Blend', 'girlsSmall', '', 'A cosy co-ord with a tasselled collar top and wide-leg pants — stylish for winter outings.'],
  [6, 'girls', 'Beige Bow Peplum Palazzo Set', 1899, 10, 'Beige', 'Cotton Linen', 'girlsSmall', 'N', 'Peplum top with a statement bow and embroidered palazzo pants. Soft, breathable and photo-ready.'],
  [7, 'girls', 'Olive Wrap Shirt & Palazzo Set', 1399, 0, 'Olive & White', 'Crinkle Cotton', 'girlsSmall', 'F', 'A smart wrap-style shirt with floral-appliqué white palazzo. Easy, comfortable everyday wear.'],
  [8, 'girls', 'Copper Butterfly Party Frock', 1699, 20, 'Copper', 'Brocade', 'girlsSmall', 'X', 'A twirl-ready party frock with ruffled sleeves and a butterfly motif on the bodice.'],
  [9, 'girls', 'Denim-Blue Bow Pleated Dress', 1499, 0, 'Denim Blue', 'Printed Georgette', 'girlsSmall', '', 'A pleated knee-length dress with flutter sleeves and a pretty bow at the waist.'],
  [10, 'boys', 'Ivory Embroidered Jacket & Trouser Set', 2699, 15, 'Ivory', 'Jacquard Blend', 'boysFest', 'NF', 'A dapper festive jacket set with fine self-embroidery, with matching trousers. Perfect for weddings.'],
  [11, 'girls', 'Sky Blue Ruffle Frock', 1299, 0, 'Sky Blue', 'Cotton Linen', 'girlsSmall', 'N', 'A sleeveless A-line frock with a tiered ruffle hem and a tie-up waist ribbon.'],
  [12, 'boys', 'Black Denim Jacket & Cargo Set', 1999, 10, 'Black & Khaki', 'Denim & Cotton Twill', 'boys', 'F', 'Cool three-piece look: a patched denim jacket, graphic tee and utility cargo pants.'],
  [13, 'boys', 'Cream Embroidered Nehru Jacket Set', 2399, 0, 'Cream', 'Cotton Silk', 'boysFest', 'F', 'A classic Nehru-collar jacket with motif embroidery, worn over a kurta with matching pants.'],
  [14, 'boys', 'Beige Utility Jacket & Cargo Pants Set', 2099, 12, 'Beige & Brown', 'Cotton Twill', 'boys', 'N', 'A straight-fit utility jacket with chunky cargo pants for a rugged, street-smart look.'],
  [15, 'boys', 'Chambray Shirt & Suspender Trousers', 1799, 0, 'Blue & Grey', 'Chambray Cotton', 'boys', '', 'A gentleman-in-the-making outfit: chambray shirt, bow tie and suspender trousers.'],
  [16, 'boys', 'Navy Polo & Shorts Set', 999, 0, 'Navy & Grey', 'Cotton Pique', 'boys', 'F', 'Sporty polo tee with contrast collar and comfy shorts. A summer essential.'],
  [17, 'boys', 'Striped Tee & Shorts Set', 849, 10, 'Maroon Stripe', 'Soft Cotton', 'boys', 'N', 'Breathable striped tee with a pocket patch and drawstring shorts for everyday adventures.'],
  [18, 'boys', 'Plum Graphic Tee & Shorts Set', 899, 0, 'Plum & Beige', 'Cotton Jersey', 'boys', '', 'Soft cotton graphic tee with trendy embroidered detail and matching shorts.'],
  [19, 'boys', 'Printed Tee & Denim Shorts Set', 949, 15, 'Multicolour', 'Cotton & Denim', 'boys', 'X', 'Bright printed tee paired with washed denim shorts — made for play dates.'],
  [20, 'boys', 'Cream Polo Sweatshirt & Cargo Pants', 1499, 0, 'Cream & Tan', 'Fleece & Twill', 'boys', 'N', 'A polo-collar sweatshirt with badge detail and loose-fit cargo pants.'],
  [21, 'boys', 'Korean-Fit Colour-Block Sweatshirt & Jeans', 1599, 20, 'Mustard & Blue', 'Cotton Fleece & Denim', 'boys', 'F', 'Relaxed Korean-fit colour-block sweatshirt with stylish loose-fit jeans.'],
  [22, 'boys', 'Colour-Block Polo & Cargo Pants Set', 1449, 0, 'Yellow & Navy', 'Cotton & Twill', 'boys', '', 'Sporty long-sleeve polo with contrast panels and a relaxed cargo fit.'],
  [23, 'boys', 'Cream Sweatshirt & Brown Cargo Set', 1549, 10, 'Cream & Brown', 'Cotton Fleece', 'boys', 'N', 'Layered colour-block sweatshirt with matching brown cargo pants.'],
  [24, 'boys', 'Maroon Graphic Tee & Grey Pants Set', 1199, 0, 'Maroon & Grey', 'Cotton Jersey', 'boys', '', 'Full-sleeve graphic tee with slim grey pants for a clean, casual look.'],
  [25, 'boys', 'Striped Polo & Loose-Fit Cargo Set', 1399, 0, 'Sage & Khaki', 'Cotton Pique & Twill', 'boys', 'F', 'Twinning-ready striped polo with loose-fit cargo pants — brothers will love it.'],
  [26, 'boys', 'Pastel Graphic Sweatshirt & Cargo Jeans', 1349, 15, 'Pastel Mix', 'Cotton Fleece & Denim', 'boys', '', 'Cute graphic sweatshirts in pastel shades with comfy cargo jeans.'],
  [27, 'boys', 'Colour-Block Sweatshirt & Denim Set', 1499, 0, 'Grey, Red & Navy', 'Cotton Fleece & Denim', 'boys', '', 'Colour-block sweatshirt with character print, paired with sturdy cargo denim.'],
  [28, 'boys', 'Pastel Sweatshirt & Jeans Set', 1299, 10, 'Yellow & Mint', 'Cotton Fleece & Denim', 'boys', 'N', 'Playful pastel sweatshirt and relaxed jeans — a school-break favourite.'],
  [29, 'boys', 'Hooded Sweatshirt & Jogger Set', 1699, 0, 'Rust & Cream', 'Cotton Fleece', 'boys', 'F', 'Warm hooded sweatshirt with matching joggers. Soft inside, stylish outside.'],
  [30, 'ladies', 'Abstract Print Co-ord Night Suit', 1099, 0, 'Multicolour', 'Soft Knit', 'ladies', 'N', 'A relaxed short-sleeve night suit in a modern abstract print. Super soft for restful nights.'],
  [31, 'ladies', 'Satin Blush Floral Night Suit', 1499, 20, 'Blush Pink', 'Satin', 'ladies', 'NF', 'A luxurious satin shirt-and-pyjama set with a delicate floral print and piped collar.'],
  [32, 'ladies', 'Olive Printed Nightdress', 899, 0, 'Olive Green', 'Soft Knit', 'ladies', '', 'An easy V-neck nightdress with tonal floral print — light, soft and breathable.'],
  [33, 'ladies', 'Teal Embroidered Kurta Set', 1799, 15, 'Teal', 'Cotton', 'ladies', 'F', 'A straight-cut cotton kurta with neckline embroidery and a coordinating bottom.'],
]

const PREFIX: Record<Cat, string> = { ladies: 'L', girls: 'G', boys: 'B' }

const counters: Record<Cat, number> = { ladies: 0, girls: 0, boys: 0 }

export const PRODUCTS: Product[] = SEEDS.map(
  ([img, category, name, price, disc, colour, fabric, sizeKey, flags, description], i) => {
    const n = ++counters[category]
    const code = `RVK-${PREFIX[category]}-${String(n).padStart(4, '0')}`
    const fit =
      category === 'ladies'
        ? 'Regular fit'
        : (SIZE_SETS[sizeKey][0] as string).split(' ')[0].split('-')[0] +
          '–' +
          (SIZE_SETS[sizeKey][SIZE_SETS[sizeKey].length - 1] as string).replace(' Y', ' years').split('-')[1]
    return {
      id: code,
      code,
      name,
      description,
      category,
      price,
      discountPercent: disc > 0 ? disc : undefined,
      sizes: [...SIZE_SETS[sizeKey]],
      colour,
      fabric,
      fit,
      images: [`/products/p${String(img).padStart(2, '0')}.jpg`],
      inStock: !flags.includes('X'),
      featured: flags.includes('F'),
      isNew: flags.includes('N'),
      active: true,
      createdAt: new Date(Date.UTC(2026, 11, 19 - i)).toISOString(),
      updatedAt: new Date(Date.UTC(2026, 11, 19 - i)).toISOString(),
    }
  },
)
