import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import QuickView from '../components/QuickView'
import MobileNav from '../components/MobileNav'

export default function MainLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Header />
      <motion.main key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="min-h-[60vh]">
        <Outlet />
      </motion.main>
      <div className="pb-16 lg:pb-0"><Footer /></div>
      <QuickView />
      <MobileNav />
    </>
  )
}
