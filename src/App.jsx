import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useApiResource } from './hooks/useApi';
import { recordNavigationAttribution } from './utils/attribution';
import { AdminAuthProvider } from './context/AdminAuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import ErrorBoundary from './components/ErrorBoundary';

import Home from './pages/Home';
import About from './pages/About';
import Capabilities from './pages/Capabilities';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import CountryGuide from './pages/CountryGuide';
import Contact from './pages/Contact';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import NotFound from './pages/NotFound';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminPages from './pages/admin/AdminPages';
import AdminCountries from './pages/admin/AdminCountries';
import AdminProducts from './pages/admin/AdminProducts';
import { AdminNews, AdminFaqs, AdminSettings } from './pages/admin/AdminNewsFaqsSettings';

function NavigationObserver() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    recordNavigationAttribution(pathname);

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 80);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function PublicLayout({ children, bootstrap }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar bootstrap={bootstrap} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer navigation={bootstrap?.navigation} settings={bootstrap?.settings} />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const { data: bootstrap, loading, error, reload } = useApiResource('/api/public/bootstrap');

  if (isAdminRoute) {
    return (
      <AdminAuthProvider>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/enquiries" element={<AdminEnquiries />} />
          <Route path="/admin/pages" element={<AdminPages />} />
          <Route path="/admin/countries" element={<AdminCountries />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/news" element={<AdminNews />} />
          <Route path="/admin/faqs" element={<AdminFaqs />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AdminAuthProvider>
    );
  }

  if (loading) {
    return <LoadingState label="Connecting to Zeovus Health..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  return (
    <PublicLayout bootstrap={bootstrap}>
      <Routes>
        <Route path="/" element={<Home bootstrap={bootstrap} />} />
        <Route path="/about" element={<About />} />
        <Route path="/about/" element={<About />} />
        <Route path="/capabilities" element={<Capabilities bootstrap={bootstrap} />} />
        <Route path="/capabilities/" element={<Capabilities bootstrap={bootstrap} />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        <Route path="/products/:slug/" element={<ProductDetail />} />
        <Route path="/contact" element={<Contact bootstrap={bootstrap} />} />
        <Route path="/contact/" element={<Contact bootstrap={bootstrap} />} />
        <Route path="/pharmaceutical-supply/:slug" element={<CountryGuide />} />
        <Route path="/pharmaceutical-supply/:slug/" element={<CountryGuide />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/" element={<News />} />
        <Route path="/news/:slug" element={<NewsDetail />} />
        <Route path="/news/:slug/" element={<NewsDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <NavigationObserver />
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
