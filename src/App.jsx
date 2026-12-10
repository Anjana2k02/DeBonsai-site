import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ScrollManager from './components/ScrollManager';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import RequestQuote from './pages/RequestQuote';
import QuoteSent from './pages/QuoteSent';
import CareGuide from './pages/CareGuide';
import NotFound from './pages/NotFound';

const App = () => (
  <div className="min-h-screen flex flex-col">
    <ScrollManager />
    <Navbar />
    <main className="flex-1">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/category/:slug" element={<Shop />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/request-quote" element={<RequestQuote />} />
        <Route path="/quote-sent" element={<QuoteSent />} />
        <Route path="/checkout" element={<Navigate to="/request-quote" replace />} />
        <Route path="/care-guide" element={<CareGuide />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
    <CartDrawer />
  </div>
);

export default App;
