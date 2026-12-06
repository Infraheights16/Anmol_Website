import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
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

// The admin panel is a separate chunk of JavaScript, downloaded only when
// someone opens /admin. Customers never load it.
const AdminApp = lazy(() => import("./admin/AdminApp"));

function App() {
  const { pathname } = useLocation();

  // /admin has its own layout (sidebar), without the website's navbar.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }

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
