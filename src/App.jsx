import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ScrollManager from './components/ScrollManager';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Checkout from './pages/Checkout';
import OrderConfirmed from './pages/OrderConfirmed';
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
        <Route path="/product/:id" element={<Product />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmed" element={<OrderConfirmed />} />
        <Route path="/care-guide" element={<CareGuide />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
    <CartDrawer />
  </div>
);

export default App;
