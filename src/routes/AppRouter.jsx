import { Routes, Route } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import HomePage from '../pages/HomePage'
import ShopPage from '../pages/ShopPage'
import ProductPage from '../pages/ProductPage'
import CartPage from '../pages/CartPage'
import WishlistPage from '../pages/WishlistPage'
import AboutPage from '../pages/AboutPage'
import CollectionsPage from '../pages/CollectionsPage'
import SupportPage from '../pages/SupportPage'
import AccountPage from '../pages/AccountPage'
import AuthPage from '../pages/auth/AuthPage'
import AdminLayout from '../pages/admin/AdminLayout'
import Dashboard from '../pages/admin/Dashboard'
import Products from '../pages/admin/Products'
import Orders from '../pages/admin/Orders'
import Users from '../pages/admin/Users'
import Settings from '../pages/admin/Settings'
import Coupons from '../pages/admin/Coupons'
import Reviews from '../pages/admin/Reviews'
import SupportDesk from '../pages/admin/SupportDesk'
import { t } from '../i18n'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="*" element={<div className="container-x py-24 font-display text-5xl">{t('Страница не найдена')}</div>} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="support" element={<SupportDesk />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="users" element={<Users />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
