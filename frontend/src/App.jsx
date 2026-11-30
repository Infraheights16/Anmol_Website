import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Story from "./pages/Story";
import Products from "./pages/Products";
import YolkReport from "./pages/YolkReport";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Process from "./pages/Process";
import Checkout from "./pages/Checkout";
import OrderPlaced from "./pages/OrderPlaced";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/our-story" element={<Story />} />
        <Route path="/our-products" element={<Products />} />
        <Route path="/the-yolk-report" element={<YolkReport />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/our-process" element={<Process />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-placed/:orderNumber" element={<OrderPlaced />} />
      </Routes>
    </>
  );
}

export default App;
