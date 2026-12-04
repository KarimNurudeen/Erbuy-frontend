import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Announcement, Header, Footer, CartDrawer, SearchOverlay } from './components/Layout'
import Home from './pages/Home'
import ErrorBoundary from './components/ErrorBoundary'

const Categories = lazy(() => import('./pages/Categories'))
const Brands = lazy(() => import('./pages/Brands'))
const Collection = lazy(() => import('./pages/Collection'))
const Product = lazy(() => import('./pages/Product'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Contact = lazy(() => import('./pages/Contact'))
const Blogs = lazy(() => import('./pages/Blogs'))
const Account = lazy(() => import('./pages/Account'))
const Login = lazy(() => import('./pages/Login'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
      <ScrollTop />
      <Announcement />
      <Header />
      <main>
        <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop/:slug" element={<Collection mode="group" />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/categories/:slug" element={<Collection mode="category" />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/brands/:slug" element={<Collection mode="brand" />} />
            <Route path="/discounts" element={<Navigate to="/categories" replace />} />
            <Route path="/products" element={<Collection mode="all" />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<Blogs />} />
            <Route path="/account" element={<Account />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
    </>
  )
}
