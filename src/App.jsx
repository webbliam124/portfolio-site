import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import Home from './pages/Home';
import Upholstery from './pages/Upholstery';
import Blinds from './pages/Blinds';
import ServiceDetail from './pages/ServiceDetail';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Contact from './pages/Contact';
import './App.css';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// The router is supplied by the caller: BrowserRouter in the browser (main.jsx),
// StaticRouter when pages are pre-rendered at build time (entry-server.jsx).
function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upholstery" element={<Upholstery />} />
        <Route path="/upholstery/:serviceId" element={<ServiceDetail type="upholstery" />} />
        <Route path="/blinds" element={<Blinds />} />
        <Route path="/blinds/:serviceId" element={<ServiceDetail type="blinds" />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default App;
