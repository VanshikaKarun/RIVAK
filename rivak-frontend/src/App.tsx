import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProductDetail from './pages/ProductDetail'
import Shop from './pages/Shop'
import Wishlist from './pages/Wishlist'

// The admin area is code-split so it never slows down the public site.
const RequireUser = lazy(() => import('./admin/guards').then((m) => ({ default: m.RequireUser })))
const RequireAdmin = lazy(() => import('./admin/guards').then((m) => ({ default: m.RequireAdmin })))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminLogin = lazy(() => import('./admin/pages/Login'))
const ChangePassword = lazy(() => import('./admin/pages/ChangePassword'))
const Dashboard = lazy(() => import('./admin/pages/Dashboard'))
const AdminProducts = lazy(() => import('./admin/pages/Products'))
const ProductForm = lazy(() => import('./admin/pages/ProductForm'))
const ImportPage = lazy(() => import('./admin/pages/ImportPage'))
const Users = lazy(() => import('./admin/pages/Users'))

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center text-sm text-ink/40" role="status">Loading…</div>
)

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:cat" element={<Shop />} />
          <Route path="shop/:cat/:sub" element={<Shop />} />
          <Route path="product/:code" element={<ProductDetail />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<RequireUser />}>
          <Route path="change-password" element={<ChangePassword />} />
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:code" element={<ProductForm />} />
            <Route path="import" element={<ImportPage />} />
            <Route element={<RequireAdmin />}>
              <Route path="users" element={<Users />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
