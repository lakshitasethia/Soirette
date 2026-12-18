import { useEffect } from 'react';
import Mast from './components/Mast.jsx';
import Hero from './components/Hero.jsx';
import Strip from './components/Strip.jsx';
import Flavours from './components/Flavours.jsx';
import Loader from './components/Loader.jsx';
import Box from './components/Box.jsx';
import Compare from './components/Compare.jsx';
import { GiftBoxProvider } from './components/GiftBox.jsx';
import Menu from './components/Menu.jsx';
import Rating from './components/Rating.jsx';
import Reserve from './components/Reserve.jsx';
import Visit from './components/Visit.jsx';
import Footer from './components/Footer.jsx';
import OrderBar from './components/OrderBar.jsx';
import Checkout from './components/Checkout.jsx';
import { ScrollTrigger, startLenis, stopLenis } from './lib/motion.js';
import { OrderProvider } from './lib/order.jsx';

export default function App() {
  useEffect(() => {
    startLenis();
    // pins measure once fonts and photographs have settled
    const refresh = () => ScrollTrigger.refresh();
    addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => { removeEventListener('load', refresh); stopLenis(); };
  }, []);

  return (
    <OrderProvider>
      <GiftBoxProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Mast />
      <main id="main">
        <Hero />
        <Strip />
        <Flavours />
        <Compare />
        <Box />
        <Menu />
        <Rating />
        <Reserve />
        <Visit />
      </main>
      <Footer />
      <OrderBar />
      <Checkout />
      <Loader />
      </GiftBoxProvider>
    </OrderProvider>
  );
}
