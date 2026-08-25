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
      </Routes>
    </>
  );
}

export default App;



// import { useRef, useState } from 'react';

// export default function App() {
//   const [navOpen, setNavOpen] = useState(false);
//   const carouselRef = useRef(null);

//   const scrollCarousel = (dir) => {
//     if (carouselRef.current) {
//       carouselRef.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
//     }
//   };

//   return (
//     <div className="anmol-egg-site">
//       <style>{`

//   :root{
//     --dark:#242f17;
//     --dark-2:#2e3b1d;
//     --dark-3:#3a4926;
//     --gold:#e5a53b;
//     --gold-deep:#c6842a;
//     --cream:#fbf2de;
//     --cream-2:#f7efdb;
//     --paper:#fdfbf4;
//     --white:#ffffff;
//     --ink:#232d17;
//     --muted:#6c7259;
//     --line:#e8e0c8;
//     --egg:#d9a969;
//     --egg-dark:#b9855a;
//     --shadow: 0 10px 30px -12px rgba(35,45,23,0.18);
//   }
//   *{box-sizing:border-box;margin:0;padding:0;}
//   html{scroll-behavior:smooth;}
//   body{
//     font-family:'Inter',sans-serif;
//     color:var(--ink);
//     background:var(--cream);
//     -webkit-font-smoothing:antialiased;
//     overflow-x:hidden;
//   }
//   h1,h2,h3,h4{font-family:'Poppins',sans-serif;line-height:1.1;color:var(--ink);}
//   a{text-decoration:none;color:inherit;}
//   ul{list-style:none;}
//   img,svg{display:block;max-width:100%;}
//   .container{max-width:1280px;margin:0 auto;padding:0 32px;}
//   .script{font-family:'Caveat',cursive;}
//   .icon{width:1em;height:1em;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;}

//   /* ---------- Buttons ---------- */
//   .btn{
//     display:inline-flex;align-items:center;gap:8px;
//     font-family:'Poppins',sans-serif;font-weight:600;font-size:13.5px;
//     letter-spacing:.03em;text-transform:uppercase;
//     padding:14px 26px;border-radius:8px;border:1.5px solid transparent;
//     cursor:pointer;transition:transform .15s ease, box-shadow .15s ease, background .15s ease;
//     white-space:nowrap;
//   }
//   .btn:hover{transform:translateY(-2px);}
//   .btn-gold{background:var(--gold);color:var(--dark);}
//   .btn-gold:hover{background:var(--gold-deep);}
//   .btn-dark{background:var(--dark);color:var(--cream);}
//   .btn-dark:hover{background:var(--dark-3);}
//   .btn-outline{background:transparent;border-color:var(--dark);color:var(--dark);}
//   .btn-outline:hover{background:var(--dark);color:var(--cream);}
//   .btn-dark-sm{background:var(--dark);color:var(--cream);font-size:12px;padding:11px 20px;border-radius:7px;display:inline-flex;gap:6px;align-items:center;font-weight:600;}
//   .btn-dark-sm:hover{background:var(--dark-3);}
//   .link-arrow{font-family:'Poppins',sans-serif;font-weight:600;font-size:13px;color:var(--dark);display:inline-flex;align-items:center;gap:6px;border-bottom:1.5px solid var(--gold);padding-bottom:2px;}
//   .link-arrow:hover{color:var(--gold-deep);}

//   /* ---------- Top utility bar ---------- */
//   .topbar{background:var(--dark);color:#d9dcc7;font-size:12px;}
//   .topbar-inner{display:flex;justify-content:space-between;align-items:center;padding:9px 32px;gap:20px;flex-wrap:wrap;}
//   .topbar-left,.topbar-right{display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
//   .topbar span{display:inline-flex;align-items:center;gap:6px;letter-spacing:.02em;}
//   .topbar .divider{opacity:.35;}
//   .topbar .icon{color:var(--gold);width:13px;height:13px;}
//   .social-mini{display:flex;gap:8px;}
//   .social-mini a{width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;}
//   .social-mini .icon{width:12px;height:12px;color:#d9dcc7;}

//   /* ---------- Header ---------- */
//   .site-header{background:var(--white);position:sticky;top:0;z-index:50;box-shadow:0 1px 0 var(--line);}
//   .header-inner{display:flex;align-items:center;justify-content:space-between;padding:14px 32px;gap:24px;}
//   .logo{display:flex;align-items:center;gap:12px;}
//   .logo-mark{width:52px;height:52px;flex-shrink:0;}
//   .logo-name{font-size:22px;font-weight:800;letter-spacing:.03em;color:var(--dark);display:block;}
//   .logo-name em{font-style:normal;color:var(--gold-deep);}
//   .logo-tagline{font-family:'Caveat',cursive;font-size:14px;color:var(--muted);display:block;margin-top:-2px;font-weight:600;}
//   .logo-est{font-size:9px;letter-spacing:.15em;color:var(--muted);text-transform:uppercase;display:block;margin-top:1px;}
//   .main-nav{display:flex;gap:26px;font-size:13.5px;font-weight:600;font-family:'Poppins',sans-serif;}
//   .main-nav a{color:var(--ink);padding-bottom:4px;border-bottom:2px solid transparent;transition:color .15s;}
//   .main-nav a.active,.main-nav a:hover{color:var(--gold-deep);border-color:var(--gold);}
//   .nav-toggle{display:none;background:none;border:none;font-size:24px;cursor:pointer;color:var(--dark);}

//   /* ---------- Hero ---------- */
//   .hero{
//     background:
//       radial-gradient(circle at 15% 20%, rgba(229,165,59,0.10), transparent 40%),
//       radial-gradient(circle at 85% 80%, rgba(58,73,38,0.10), transparent 45%),
//       linear-gradient(180deg, var(--cream) 0%, var(--cream-2) 100%);
//     padding:64px 0 40px;
//   }
//   .hero-inner{display:flex;align-items:center;gap:40px;}
//   .hero-content{flex:0 0 46%;}
//   .hero-content h1{font-size:52px;font-weight:800;letter-spacing:-.01em;color:var(--ink);}
//   .hero-content h1 .accent{color:var(--gold-deep);}
//   .hero-sub{margin-top:18px;font-size:17px;line-height:1.5;}
//   .hero-sub strong{font-family:'Poppins',sans-serif;font-weight:700;font-size:19px;}
//   .hero-sub .script{font-size:22px;color:var(--dark-3);}
//   .feature-row{display:flex;gap:22px;margin-top:32px;flex-wrap:wrap;}
//   .feature-row li{display:flex;flex-direction:column;align-items:flex-start;gap:8px;font-size:12px;font-weight:600;font-family:'Poppins',sans-serif;max-width:90px;color:var(--dark-3);}
//   .feature-row .icon-circle{width:42px;height:42px;border-radius:50%;background:var(--white);border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow);}
//   .feature-row .icon{width:20px;height:20px;color:var(--gold-deep);}
//   .hero-cta{display:flex;gap:14px;margin-top:34px;flex-wrap:wrap;}
//   .hero-visual{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center;}
//   .hero-badge{
//     position:absolute;bottom:6%;right:0;
//     background:var(--gold);color:var(--dark);
//     width:132px;height:132px;border-radius:50%;
//     display:flex;align-items:center;justify-content:center;text-align:center;
//     font-family:'Poppins',sans-serif;font-weight:800;font-size:13px;line-height:1.35;
//     transform:rotate(-8deg);box-shadow:var(--shadow);
//     border:3px dashed rgba(36,45,23,0.25);
//   }
//   .hero-badge .script{display:block;font-family:'Caveat',cursive;font-size:19px;font-weight:700;margin-top:2px;}

//   /* ---------- Stats bar ---------- */
//   .stats-bar{background:var(--dark);color:var(--cream);padding:34px 0;}
//   .stats-inner{display:grid;grid-template-columns:repeat(4,1fr);gap:0;}
//   .stat{display:flex;align-items:center;gap:14px;padding:0 24px;border-left:1px solid rgba(255,255,255,0.12);}
//   .stat:first-child{border-left:none;padding-left:0;}
//   .stat-icon{width:44px;height:44px;flex-shrink:0;border-radius:50%;background:rgba(229,165,59,0.15);display:flex;align-items:center;justify-content:center;}
//   .stat-icon .icon{width:22px;height:22px;color:var(--gold);}
//   .stat strong{display:block;font-family:'Poppins',sans-serif;font-weight:700;font-size:15px;letter-spacing:.01em;}
//   .stat span{display:block;font-size:12px;color:#c7cbb2;margin-top:3px;line-height:1.4;}

//   /* ---------- Bento sections ---------- */
//   .bento{padding:56px 0;}
//   .bento-grid{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:22px;}
//   .card{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:28px;box-shadow:var(--shadow);}
//   .card h3{font-size:19px;font-weight:700;}
//   .card h3 em{font-style:normal;color:var(--gold-deep);}
//   .card > p{color:var(--muted);font-size:13.5px;line-height:1.6;margin-top:10px;}

//   /* Standard card */
//   .card-standard .subhead{font-size:15px;font-weight:600;color:var(--muted);display:block;margin-top:2px;}
//   .steps{display:flex;align-items:flex-start;margin-top:26px;position:relative;}
//   .step{flex:1;text-align:center;position:relative;}
//   .step-circle{width:52px;height:52px;border-radius:50%;background:var(--cream-2);border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;margin:0 auto;}
//   .step-circle .icon{width:22px;height:22px;color:var(--dark-3);}
//   .step-num{font-family:'Poppins',sans-serif;font-weight:800;font-size:12px;color:var(--gold-deep);margin-top:10px;}
//   .step-label{font-family:'Poppins',sans-serif;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.02em;margin-top:2px;}
//   .step-desc{font-size:10.5px;color:var(--muted);margin-top:4px;line-height:1.4;padding:0 2px;}
//   .step-arrow{position:absolute;top:24px;right:-11px;color:var(--line);width:16px;height:16px;z-index:2;}
//   .steps-tagline{margin-top:22px;font-family:'Caveat',cursive;font-size:18px;color:var(--dark-3);font-weight:700;text-align:center;}

//   /* Farm card */
//   .card-farm{display:flex;flex-direction:column;}
//   .card-photo{border-radius:12px;overflow:hidden;height:150px;margin-bottom:16px;}
//   .card-farm h3{font-size:20px;}
//   .card-farm .btn-dark-sm{margin-top:16px;align-self:flex-start;}

//   /* Pack card */
//   .pack-list{margin-top:18px;display:flex;flex-direction:column;gap:16px;}
//   .pack-list li{display:flex;align-items:center;gap:14px;}
//   .pack-thumb{width:46px;height:46px;flex-shrink:0;}
//   .pack-name{font-family:'Poppins',sans-serif;font-weight:700;font-size:14px;}
//   .pack-count{font-size:11px;color:var(--gold-deep);font-weight:600;}
//   .pack-desc{font-size:12px;color:var(--muted);margin-top:2px;}
//   .card-pack .link-arrow{margin-top:18px;display:inline-flex;}

//   /* Dark crack-the-code card */
//   .card-dark{background:var(--dark);color:var(--cream);border:none;}
//   .card-dark h3{color:var(--cream);display:flex;align-items:center;gap:8px;}
//   .card-dark h3 .icon{color:var(--gold);width:18px;height:18px;}
//   .code-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:20px;background:rgba(255,255,255,0.06);border-radius:12px;padding:16px 6px;}
//   .code-stats div{text-align:center;}
//   .code-stats strong{font-family:'Poppins',sans-serif;font-size:22px;font-weight:800;color:var(--gold);display:block;}
//   .code-stats span{font-size:10px;color:#c7cbb2;line-height:1.35;display:block;margin-top:4px;}
//   .cook-icons{display:flex;justify-content:space-between;margin-top:20px;gap:4px;}
//   .cook-icons li{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:9px;text-align:center;color:#d9dcc7;font-weight:600;font-family:'Poppins',sans-serif;}
//   .cook-icons .icon-circle-sm{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;}
//   .cook-icons .icon{width:16px;height:16px;color:var(--gold);}
//   .card-dark > p.callout{margin-top:18px;font-weight:600;font-size:13.5px;color:var(--cream);}
//   .card-dark .fn{font-size:10px;color:#96997f;display:block;margin-top:8px;}

//   /* Tray card */
//   .card-tray{text-align:left;}
//   .phone-mock{display:flex;justify-content:center;margin:18px 0;}
//   .phone-frame{width:118px;}
//   .card-tray .btn-dark-sm{display:flex;width:fit-content;margin:0 auto;}

//   /* Spotted card */
//   .card-spotted p{margin-top:10px;}
//   .card-spotted strong{color:var(--gold-deep);}
//   .gallery{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:18px;}
//   .gallery-item{aspect-ratio:1;border-radius:8px;overflow:hidden;}
//   .card-spotted .link-arrow{margin-top:16px;display:inline-flex;font-size:12px;}

//   /* ---------- Sell / Buy section ---------- */
//   .sell-buy{background:var(--cream-2);padding:56px 0;}
//   .sell-buy-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:22px;align-items:stretch;}
//   .sell-buy .card{display:flex;flex-direction:column;}
//   .sell h3,.buy h3{font-size:24px;}
//   .sell p,.buy p{color:var(--muted);font-size:13.5px;margin-top:8px;line-height:1.55;}
//   .icon-row{display:flex;justify-content:space-between;margin-top:22px;gap:6px;}
//   .icon-row li{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;font-size:10px;font-weight:600;font-family:'Poppins',sans-serif;color:var(--dark-3);max-width:64px;}
//   .icon-row .icon-circle{width:40px;height:40px;border-radius:50%;background:var(--cream);border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;}
//   .icon-row .icon{width:18px;height:18px;color:var(--gold-deep);}
//   .sell .btn-dark-sm{margin-top:24px;align-self:flex-start;}
//   .pin-form{display:flex;gap:10px;margin-top:20px;}
//   .pin-form input{flex:1;border:1.5px solid var(--line);border-radius:8px;padding:12px 14px;font-family:'Inter',sans-serif;font-size:13px;background:var(--white);}
//   .pin-form input:focus{outline:2px solid var(--gold);}
//   .pin-form button{white-space:nowrap;}
//   .or-divider{text-align:center;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin:22px 0 14px;position:relative;}
//   .or-divider::before,.or-divider::after{content:"";position:absolute;top:50%;width:32%;height:1px;background:var(--line);}
//   .or-divider::before{left:0;}
//   .or-divider::after{right:0;}
//   .platforms{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}
//   .platform-badge{border:1.5px solid var(--line);background:var(--white);border-radius:8px;padding:9px 14px;font-family:'Poppins',sans-serif;font-weight:700;font-size:12px;display:flex;align-items:center;gap:6px;}
//   .platform-badge.blinkit{color:#f8cb46;background:#1c1c1c;}
//   .platform-badge.zepto{color:#8b2fc9;}
//   .platform-badge.swiggy{color:#fc8019;}
//   .basket-visual{border-radius:18px;overflow:hidden;box-shadow:var(--shadow);}

//   /* ---------- Yolk report ---------- */
//   .yolk-report{padding:56px 0 60px;}
//   .yolk-header{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:26px;gap:20px;flex-wrap:wrap;}
//   .yolk-header h3{font-size:26px;}
//   .yolk-header p{color:var(--muted);font-size:13.5px;margin-top:6px;}
//   .yolk-header .btn-dark-sm{margin-top:16px;}
//   .carousel-arrows{display:flex;gap:10px;}
//   .carousel-arrows button{width:38px;height:38px;border-radius:50%;border:1.5px solid var(--line);background:var(--paper);cursor:pointer;font-size:15px;color:var(--dark);transition:background .15s;}
//   .carousel-arrows button:hover{background:var(--gold);border-color:var(--gold);}
//   .blog-carousel{display:flex;gap:20px;overflow-x:auto;scroll-behavior:smooth;padding-bottom:8px;scrollbar-width:none;}
//   .blog-carousel::-webkit-scrollbar{display:none;}
//   .blog-card{flex:0 0 220px;background:var(--paper);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:var(--shadow);}
//   .blog-thumb{height:130px;}
//   .blog-card h4{font-size:13.5px;font-weight:700;padding:14px 16px 18px;line-height:1.4;}

//   /* ---------- Footer ---------- */
//   footer{background:var(--dark);color:#c7cbb2;padding:56px 0 0;position:relative;overflow:hidden;}
//   .footer-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr 1fr;gap:32px;padding-bottom:40px;position:relative;z-index:1;}
//   .footer-brand .logo-name{color:var(--cream);}
//   .footer-brand .logo-tagline{color:#a7ac8f;}
//   .footer-brand .logo-est{color:#8b8f73;}
//   .footer-brand p.desc{margin-top:14px;font-size:12.5px;line-height:1.6;color:#9ba084;max-width:240px;}
//   footer h4{font-family:'Poppins',sans-serif;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--gold);margin-bottom:16px;}
//   footer ul{display:flex;flex-direction:column;gap:10px;font-size:13px;}
//   footer ul a:hover{color:var(--gold);}
//   .footer-contact li{display:flex;align-items:flex-start;gap:8px;}
//   .footer-contact .icon{width:14px;height:14px;color:var(--gold);margin-top:3px;flex-shrink:0;}
//   .footer-social{display:flex;gap:10px;}
//   .footer-social a{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;}
//   .footer-social .icon{width:15px;height:15px;color:var(--cream);}
//   .footer-bottom{border-top:1px solid rgba(255,255,255,0.1);padding:18px 32px;text-align:center;font-size:12px;color:#8b8f73;position:relative;z-index:1;}
//   .footer-deco{position:absolute;bottom:-10px;right:-40px;width:340px;opacity:.08;pointer-events:none;}

//   /* ---------- Responsive ---------- */
//   @media (max-width:1024px){
//     .bento-grid,.sell-buy-grid{grid-template-columns:1fr;}
//     .hero-inner{flex-direction:column;}
//     .hero-content{flex:none;text-align:center;}
//     .feature-row{justify-content:center;}
//     .hero-cta{justify-content:center;}
//     .hero-visual{margin-top:20px;}
//     .stats-inner{grid-template-columns:repeat(2,1fr);row-gap:22px;}
//     .stat:nth-child(3){border-left:none;}
//     .footer-grid{grid-template-columns:1fr 1fr;}
//     .footer-brand{grid-column:1 / -1;}
//   }
//   @media (max-width:768px){
//     .main-nav{position:fixed;top:0;left:0;right:0;bottom:0;background:var(--white);flex-direction:column;padding:100px 32px 32px;gap:20px;font-size:18px;transform:translateX(100%);transition:transform .25s ease;z-index:60;}
//     .main-nav.open{transform:translateX(0);}
//     .nav-toggle{display:block;z-index:70;}
//     .topbar-right{display:none;}
//     .hero-content h1{font-size:38px;}
//     .footer-grid{grid-template-columns:1fr;}
//   }

//       `}</style>




//       <div className="topbar">
//         <div className="container topbar-inner">
//           <div className="topbar-left">
//             <span><svg className="icon" viewBox="0 0 24 24"><path d="M12 2C8 6 6 10 6 13a6 6 0 0 0 12 0c0-3-2-7-6-11z"/></svg> Farm Fresh Eggs</span>
//             <span className="divider">|</span>
//             <span><svg className="icon" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z"/></svg> Pure &amp; Natural</span>
//             <span className="divider">|</span>
//             <span><svg className="icon" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9C1 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23 8.5 21.5 12 19 16.5 12 21 12 21z"/></svg> Ethically Farmed</span>
//           </div>
//           <div className="topbar-right">
//             <span><svg className="icon" viewBox="0 0 24 24"><path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13z"/><circle cx="12" cy="9" r="2.4"/></svg> Aashirwad Farm, Local Area, India</span>
//             <span><svg className="icon" viewBox="0 0 24 24"><path d="M4 4l4-1 2 5-2 1a12 12 0 0 0 6 6l1-2 5 2-1 4c-8 1-15-6-15-15z"/></svg> +91 98765 43210</span>
//             <span>Follow us:
//               <span className="social-mini">
//                 <a href="#" aria-label="Instagram"><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></a>
//                 <a href="#" aria-label="Facebook"><svg className="icon" viewBox="0 0 24 24"><path d="M14 9h3V6h-3c-2 0-3.5 1.5-3.5 3.5V11H8v3h2.5v7h3v-7H16l.5-3h-3V9.8c0-.5.3-.8.8-.8z"/></svg></a>
//               </span>
//             </span>
//           </div>
//         </div>
//       </div>


//       <header className="site-header">
//         <div className="container header-inner">
//           <a className="logo" href="#">
//             <svg className="logo-mark" viewBox="0 0 60 60">
//               <circle cx="30" cy="30" r="29" fill="#e5a53b"/>
//               <ellipse cx="27" cy="35" rx="13" ry="12" fill="#242f17"/>
//               <circle cx="34" cy="22" r="9" fill="#242f17"/>
//               <path d="M34 13c2-3 6-3 7-1-2 0-4 1-5 3z" fill="#e5a53b"/>
//               <path d="M42 20l6 2-5 3z" fill="#c6842a"/>
//               <circle cx="37" cy="20" r="1.3" fill="#fbf2de"/>
//               <path d="M16 34c-3 1-5 4-4 7" stroke="#e5a53b" strokeWidth="2" fill="none" strokeLinecap="round"/>
//             </svg>
//             <span>
//               <span className="logo-name">ANMOL <em>EGG</em></span>
//               <span className="logo-tagline">Aashirwad Apka, Zimadari Hamari.</span>
//               <span className="logo-est">— Est. 2014 —</span>
//             </span>
//           </a>
//           <nav className={`main-nav ${navOpen ? 'open' : ''}`}>
//             <a href="#" className="active" onClick={() => setNavOpen(false)}>Home</a>
//             <a href="#story" onClick={() => setNavOpen(false)}>Our Story</a>
//             <a href="#process" onClick={() => setNavOpen(false)}>Our Process</a>
//             <a href="#products" onClick={() => setNavOpen(false)}>Our Products</a>
//             <a href="#yolk" onClick={() => setNavOpen(false)}>The Yolk Report</a>
//             <a href="#partners" onClick={() => setNavOpen(false)}>For Partners</a>
//             <a href="#contact" onClick={() => setNavOpen(false)}>Contact</a>
//           </nav>
//           <a className="btn btn-gold" href="#products">Buy Anmol
//             <svg className="icon" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.5 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/></svg>
//           </a>
//           <button className="nav-toggle" aria-label="Toggle menu" onClick={() => setNavOpen(!navOpen)}>{navOpen ? '✕' : '☰'}</button>
//         </div>
//       </header>


//       <section className="hero">
//         <div className="container hero-inner">
//           <div className="hero-content">
//             <h1>Har Subeh,<br /><span className="accent">Kuch Anmol.</span></h1>
//             <p className="hero-sub">
//               <strong>Farm Fresh Eggs.</strong><br />
//               <span className="script">Aashirwad Appka, Zimnedari Hamari.</span>
//             </p>
//             <ul className="feature-row">
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="7" ry="8.5"/></svg></span>Farm Fresh Eggs</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z"/></svg></span>High in Protein</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M6 20C4 12 8 4 18 4c1 8-4 14-12 16z"/><path d="M6 20c0-4 2-7 5-9"/></svg></span>Naturally Nutritious</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9C1 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23 8.5 21.5 12 19 16.5 12 21 12 21z"/></svg></span>Hygienically Packed</li>
//             </ul>
//             <div className="hero-cta">
//               <a href="#products" className="btn btn-dark">Shop Eggs
//                 <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//               </a>
//               <a href="#process" className="btn btn-outline">Our Process
//                 <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//               </a>
//             </div>
//           </div>

//           <div className="hero-visual">
//             <svg viewBox="0 0 560 420" width="100%" style={{maxWidth: '560px'}}>

//               <ellipse cx="280" cy="390" rx="230" ry="18" fill="#242f17" opacity="0.08"/>

//               <g transform="translate(30,220)">
//                 <rect x="0" y="20" width="120" height="90" rx="6" fill="#e9d3a3" stroke="#c9ad74" strokeWidth="2"/>
//                 <path d="M0 20 L20 0 H100 L120 20 Z" fill="#f3e2bb" stroke="#c9ad74" strokeWidth="2"/>
//                 <circle cx="30" cy="30" r="7" fill="#e5a53b"/>
//                 <text x="42" y="34" fontFamily="Poppins" fontWeight="800" fontSize="9" fill="#242f17">ANMOL</text>
//                 <text x="20" y="70" fontFamily="Poppins" fontWeight="800" fontSize="15" fill="#242f17" textAnchor="middle" transform="translate(40,0)">6 EGGS</text>
//                 <rect x="10" y="82" width="100" height="18" rx="3" fill="#242f17"/>
//                 <text x="60" y="94" fontFamily="Poppins" fontWeight="700" fontSize="6.5" fill="#fbf2de" textAnchor="middle">FARM FRESH EGGS</text>
//               </g>

//               <g transform="translate(175,150)">
//                 <rect x="0" y="30" width="160" height="120" rx="8" fill="#efe0bb" stroke="#c9ad74" strokeWidth="2"/>
//                 <path d="M0 30 L26 0 H134 L160 30 Z" fill="#f6ead0" stroke="#c9ad74" strokeWidth="2"/>
//                 <circle cx="40" cy="45" r="9" fill="#e5a53b"/>
//                 <text x="55" y="49" fontFamily="Poppins" fontWeight="800" fontSize="11" fill="#242f17">ANMOL</text>
//                 <text x="80" y="100" fontFamily="Poppins" fontWeight="800" fontSize="19" fill="#242f17" textAnchor="middle">12 EGGS</text>
//                 <rect x="14" y="115" width="132" height="22" rx="4" fill="#242f17"/>
//                 <text x="80" y="130" fontFamily="Poppins" fontWeight="700" fontSize="8" fill="#fbf2de" textAnchor="middle">FARM FRESH EGGS</text>
//               </g>

//               <g transform="translate(330,60)">
//                 <rect x="0" y="45" width="215" height="150" rx="10" fill="#f4ebd2" stroke="#c9ad74" strokeWidth="2"/>
//                 <path d="M0 45 L34 0 H181 L215 45 Z" fill="#f9f1de" stroke="#c9ad74" strokeWidth="2"/>
//                 <circle cx="50" cy="65" r="11" fill="#e5a53b"/>
//                 <text x="68" y="70" fontFamily="Poppins" fontWeight="800" fontSize="14" fill="#242f17">ANMOL</text>
//                 <text x="68" y="82" fontFamily="Caveat" fontWeight="700" fontSize="9" fill="#6c7259">Aashirwad Apka, Zimnedari Hamari</text>
//                 <text x="107" y="115" fontFamily="Poppins" fontWeight="800" fontSize="17" fill="#242f17" textAnchor="middle">30 EGGS</text>
//                 <g>
//                   <ellipse cx="30" cy="145" rx="13" ry="16" fill="#dba86b" stroke="#b9855a"/>
//                   <ellipse cx="60" cy="145" rx="13" ry="16" fill="#e2b479" stroke="#b9855a"/>
//                   <ellipse cx="90" cy="145" rx="13" ry="16" fill="#dba86b" stroke="#b9855a"/>
//                   <ellipse cx="120" cy="145" rx="13" ry="16" fill="#e2b479" stroke="#b9855a"/>
//                   <ellipse cx="150" cy="145" rx="13" ry="16" fill="#dba86b" stroke="#b9855a"/>
//                   <ellipse cx="180" cy="145" rx="13" ry="16" fill="#e2b479" stroke="#b9855a"/>
//                 </g>
//                 <rect x="20" y="168" width="175" height="22" rx="4" fill="#242f17"/>
//                 <text x="107" y="183" fontFamily="Poppins" fontWeight="700" fontSize="8.5" fill="#fbf2de" textAnchor="middle">FARM FRESH EGGS</text>
//               </g>

//               <ellipse cx="240" cy="360" rx="19" ry="23" fill="#dba86b" stroke="#b9855a" strokeWidth="1.5"/>
//               <ellipse cx="278" cy="368" rx="17" ry="21" fill="#e2b479" stroke="#b9855a" strokeWidth="1.5"/>

//               <g transform="translate(300,345)">
//                 <path d="M0 20c0-14 10-24 22-24s22 10 22 24-10 18-22 18S0 34 0 20z" fill="#f4ebd2" stroke="#c9ad74" strokeWidth="1.5"/>
//                 <circle cx="22" cy="22" r="11" fill="#e5a53b"/>
//                 <circle cx="18" cy="18" r="3" fill="#f3c169" opacity="0.7"/>
//               </g>

//               <g stroke="#c9ad74" strokeWidth="2" strokeLinecap="round" opacity="0.5">
//                 <path d="M20 400 l30 -14"/><path d="M50 405 l30 -16"/><path d="M480 400 l-30 -14"/><path d="M510 405 l-30 -16"/>
//               </g>
//             </svg>
//             <div className="hero-badge">Pure Eggs.<br />Pure Care.<span className="script">Pure You.</span></div>
//           </div>
//         </div>
//       </section>


//       <section className="stats-bar">
//         <div className="container stats-inner">
//           <div className="stat">
//             <div className="stat-icon"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M8 13l-2 8 6-3 6 3-2-8"/></svg></div>
//             <div><strong>Since 2014</strong><span>Over a decade of trust and experience.</span></div>
//           </div>
//           <div className="stat">
//             <div className="stat-icon"><svg className="icon" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9C1 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23 8.5 21.5 12 19 16.5 12 21 12 21z"/></svg></div>
//             <div><strong>20,000+</strong><span>Birds under our care. Quality is our habit.</span></div>
//           </div>
//           <div className="stat">
//             <div className="stat-icon"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg></div>
//             <div><strong>Quality Checked</strong><span>Every egg is sorted &amp; checked before it reaches you.</span></div>
//           </div>
//           <div className="stat">
//             <div className="stat-icon"><svg className="icon" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.5 2.5-6 6-6s6 2.5 6 6M10 20c0-3.5 2.5-6 6-6s6 2.5 6 6"/></svg></div>
//             <div><strong>Trusted by 1000+ Families</strong><span>Loved by homes, recommended by hearts.</span></div>
//           </div>
//         </div>
//       </section>


//       <section className="bento" id="process">
//         <div className="container bento-grid">


//           <div className="card card-standard">
//             <h3>The Anmol Standard™<span className="subhead">From <em>Farm</em> to <em>Tray</em></span></h3>
//             <div className="steps">
//               <div className="step">
//                 <div className="step-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M2.5 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/></svg></div>
//                 <div className="step-num">01</div><div className="step-label">Collected</div>
//                 <div className="step-desc">Fresh eggs collected with care.</div>
//                 <svg className="step-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
//               </div>
//               <div className="step">
//                 <div className="step-circle"><svg className="icon" viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="6" ry="7"/><circle cx="17" cy="7" r="4"/></svg></div>
//                 <div className="step-num">02</div><div className="step-label">Sorted</div>
//                 <div className="step-desc">Eggs are visually inspected.</div>
//                 <svg className="step-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
//               </div>
//               <div className="step">
//                 <div className="step-circle"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg></div>
//                 <div className="step-num">03</div><div className="step-label">Checked</div>
//                 <div className="step-desc">Cracked or unsuitable eggs are removed.</div>
//                 <svg className="step-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
//               </div>
//               <div className="step">
//                 <div className="step-circle"><svg className="icon" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M4 8l8-4 8 4"/></svg></div>
//                 <div className="step-num">04</div><div className="step-label">Packed</div>
//                 <div className="step-desc">Packed with care in protective trays.</div>
//                 <svg className="step-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
//               </div>
//               <div className="step">
//                 <div className="step-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M3 16V8a2 2 0 0 1 2-2h9v10H5a2 2 0 0 1-2-2z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7.5" cy="18.5" r="1.6"/><circle cx="17.5" cy="18.5" r="1.6"/></svg></div>
//                 <div className="step-num">05</div><div className="step-label">Dispatched</div>
//                 <div className="step-desc">Ready to reach your table fresh.</div>
//               </div>
//             </div>
//             <p className="steps-tagline">We don't just pack eggs. We have standards. 🪶</p>
//           </div>


//           <div className="card card-farm" id="story">
//             <div className="card-photo">
//               <svg viewBox="0 0 300 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
//                 <rect width="300" height="150" fill="#bcd4a0"/>
//                 <circle cx="255" cy="30" r="20" fill="#f3c169"/>
//                 <rect x="0" y="95" width="300" height="55" fill="#8fae6a"/>
//                 <circle cx="40" cy="90" r="18" fill="#5c7a45"/><rect x="34" y="88" width="12" height="20" fill="#7a5a3a"/>
//                 <circle cx="70" cy="80" r="22" fill="#6a8a4f"/><rect x="63" y="78" width="14" height="25" fill="#7a5a3a"/>
//                 <g transform="translate(140,60)">
//                   <rect x="0" y="30" width="70" height="35" fill="#e8e0c8"/>
//                   <path d="M-5 30 L35 5 L75 30 Z" fill="#a8452f"/>
//                   <rect x="25" y="45" width="18" height="20" fill="#6c4a2e"/>
//                 </g>
//                 <g stroke="#7a5a3a" strokeWidth="2">
//                   <path d="M0 110 h300 M20 100v20 M60 100v20 M100 100v20 M230 100v20 M270 100v20"/>
//                 </g>
//                 <g fill="#242f17">
//                   <ellipse cx="180" cy="120" rx="8" ry="6"/><circle cx="186" cy="115" r="4"/>
//                   <ellipse cx="205" cy="125" rx="8" ry="6"/><circle cx="211" cy="120" r="4"/>
//                   <ellipse cx="110" cy="128" rx="8" ry="6"/><circle cx="116" cy="123" r="4"/>
//                 </g>
//               </svg>
//             </div>
//             <h3>Real Farm.<br />Real Eggs.</h3>
//             <p>Anmol isn't just a brand. It's our farm, our people and our promise of quality since 2014.</p>
//             <a href="#" className="btn btn-dark-sm">Explore Our Farm
//               <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//             </a>
//           </div>


//           <div className="card card-pack" id="products">
//             <h3>Pick Your Pack</h3>
//             <ul className="pack-list">
//               <li>
//                 <svg className="pack-thumb" viewBox="0 0 46 46"><rect x="4" y="14" width="38" height="26" rx="4" fill="#e9d3a3" stroke="#c9ad74" strokeWidth="1.5"/><path d="M4 14 L10 5 H36 L42 14 Z" fill="#f3e2bb" stroke="#c9ad74" strokeWidth="1.5"/><circle cx="15" cy="27" r="5" fill="#dba86b"/><circle cx="30" cy="27" r="5" fill="#e2b479"/></svg>
//                 <div><span className="pack-name">Anmol Six</span> <span className="pack-count">· 6 Eggs</span><span className="pack-desc">Small pack. Big protein energy.</span></div>
//               </li>
//               <li>
//                 <svg className="pack-thumb" viewBox="0 0 46 46"><rect x="3" y="14" width="40" height="26" rx="4" fill="#efe0bb" stroke="#c9ad74" strokeWidth="1.5"/><path d="M3 14 L11 5 H35 L43 14 Z" fill="#f6ead0" stroke="#c9ad74" strokeWidth="1.5"/><circle cx="13" cy="27" r="4.3" fill="#dba86b"/><circle cx="23" cy="27" r="4.3" fill="#e2b479"/><circle cx="33" cy="27" r="4.3" fill="#dba86b"/></svg>
//                 <div><span className="pack-name">Anmol Dozen</span> <span className="pack-count">· 12 Eggs</span><span className="pack-desc">The everyday essential.</span></div>
//               </li>
//               <li>
//                 <svg className="pack-thumb" viewBox="0 0 46 46"><rect x="3" y="14" width="40" height="26" rx="4" fill="#f4ebd2" stroke="#c9ad74" strokeWidth="1.5"/><path d="M3 14 L11 5 H35 L43 14 Z" fill="#f9f1de" stroke="#c9ad74" strokeWidth="1.5"/><circle cx="11" cy="27" r="4" fill="#e2b479"/><circle cx="20" cy="27" r="4" fill="#dba86b"/><circle cx="29" cy="27" r="4" fill="#e2b479"/><circle cx="38" cy="27" r="4" fill="#dba86b"/></svg>
//                 <div><span className="pack-name">Anmol 30</span> <span className="pack-count">· 30 Eggs</span><span className="pack-desc">More eggs. Fewer restocks.</span></div>
//               </li>
//             </ul>
//             <a href="#" className="link-arrow">View All Products
//               <svg className="icon" viewBox="0 0 24 24" style={{width: '12px', height: '12px'}}><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//             </a>
//           </div>

//         </div>
//       </section>


//       <section className="bento bento-2">
//         <div className="container bento-grid">


//           <div className="card card-dark">
//             <h3><svg className="icon" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9C1 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23 8.5 21.5 12 19 16.5 12 21 12 21z"/></svg> Crack The Code</h3>
//             <div className="code-stats">
//               <div><strong>6–7g</strong><span>Approx. protein in a typical egg*</span></div>
//               <div><strong>13</strong><span>Essential vitamins &amp; minerals naturally present*</span></div>
//               <div><strong>∞</strong><span>Ways to cook it.</span></div>
//             </div>
//             <ul className="cook-icons">
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="7" ry="8"/></svg></span>Boiled</li>
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="14" r="7"/><circle cx="12" cy="14" r="2.4" fill="currentColor"/></svg></span>Fried</li>
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><path d="M4 15c2 2 4 3 8 3s6-1 8-3M6 11c0-4 3-7 6-7s6 3 6 7"/></svg></span>Scrambled</li>
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M8 12h8"/></svg></span>Poached</li>
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M6 9c0-3 2-5 6-5s6 2 6 5"/></svg></span>Anda Bhurji</li>
//               <li><span className="icon-circle-sm"><svg className="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg></span>At 2 AM</li>
//             </ul>
//             <p className="callout">Basically, the most hardworking thing in your fridge.</p>
//             <span className="fn">*Nutrition can vary by egg size.</span>
//           </div>


//           <div className="card card-tray">
//             <h3>Know Your Tray</h3>
//             <p>Scan the QR on pack to trace your batch.</p>
//             <div className="phone-mock">
//               <svg className="phone-frame" viewBox="0 0 130 260">
//                 <rect x="2" y="2" width="126" height="256" rx="20" fill="#242f17"/>
//                 <rect x="8" y="10" width="114" height="240" rx="14" fill="#fdfbf4"/>
//                 <circle cx="20" cy="24" r="6" fill="#e5a53b"/>
//                 <text x="32" y="27" fontFamily="Poppins" fontWeight="800" fontSize="8" fill="#242f17">ANMOL</text>
//                 <rect x="35" y="40" width="60" height="60" rx="4" fill="#ffffff" stroke="#e8e0c8" strokeWidth="1.5"/>
//                 <g fill="#242f17">
//                   <rect x="40" y="45" width="8" height="8"/><rect x="52" y="45" width="6" height="6"/><rect x="62" y="45" width="8" height="8"/><rect x="76" y="45" width="6" height="6"/><rect x="86" y="45" width="6" height="6"/>
//                   <rect x="40" y="57" width="6" height="6"/><rect x="72" y="57" width="8" height="8"/><rect x="86" y="57" width="6" height="6"/>
//                   <rect x="48" y="66" width="8" height="8"/><rect x="62" y="66" width="6" height="6"/><rect x="80" y="66" width="6" height="6"/>
//                   <rect x="40" y="78" width="8" height="8"/><rect x="56" y="78" width="6" height="6"/><rect x="70" y="78" width="8" height="8"/><rect x="86" y="78" width="6" height="6"/>
//                   <rect x="46" y="88" width="6" height="6"/><rect x="62" y="88" width="8" height="8"/><rect x="80" y="88" width="6" height="6"/>
//                 </g>
//                 <text x="65" y="112" fontFamily="Poppins" fontWeight="700" fontSize="6.5" fill="#6c7259" textAnchor="middle">Batch: ANM-120524-01</text>
//                 <g fontFamily="Inter" fontSize="6.2" fill="#242f17">
//                   <circle cx="22" cy="128" r="3" fill="#e5a53b"/><text x="30" y="130">Batch details</text>
//                   <circle cx="22" cy="141" r="3" fill="#e5a53b"/><text x="30" y="143">Packing date</text>
//                   <circle cx="22" cy="154" r="3" fill="#e5a53b"/><text x="30" y="156">Quality process</text>
//                   <circle cx="22" cy="167" r="3" fill="#e5a53b"/><text x="30" y="169">Packed at our farm</text>
//                 </g>
//                 <rect x="16" y="182" width="98" height="26" rx="5" fill="#242f17"/>
//                 <text x="65" y="198" fontFamily="Poppins" fontWeight="700" fontSize="7" fill="#fbf2de" textAnchor="middle">LEARN MORE</text>
//                 <ellipse cx="65" cy="235" rx="30" ry="14" fill="#e9d3a3"/>
//                 <circle cx="52" cy="233" r="8" fill="#dba86b"/><circle cx="70" cy="233" r="8" fill="#e2b479"/><circle cx="86" cy="233" r="8" fill="#dba86b"/>
//               </svg>
//             </div>
//             <a href="#" className="btn btn-dark-sm">Learn More</a>
//           </div>


//           <div className="card card-spotted">
//             <h3>Spotted Anmol?</h3>
//             <p>Crack it. Cook it. Post it.<br />Tag <strong>@anmol.eggs</strong> · <strong>#CrackAnmol</strong></p>
//             <div className="gallery">
//               <div className="gallery-item"><svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#e7cf9c"/><circle cx="30" cy="30" r="22" fill="#fdfbf4"/><circle cx="30" cy="30" r="10" fill="#e5a53b"/></svg></div>
//               <div className="gallery-item"><svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#c9a876"/><circle cx="30" cy="30" r="22" fill="#fdfbf4"/><circle cx="22" cy="26" r="8" fill="#e5a53b"/><circle cx="38" cy="34" r="8" fill="#e5a53b"/></svg></div>
//               <div className="gallery-item"><svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#dba86b"/><circle cx="30" cy="30" r="22" fill="#242f17"/><circle cx="30" cy="30" r="9" fill="#e5a53b"/></svg></div>
//               <div className="gallery-item"><svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#b9855a"/><circle cx="30" cy="30" r="22" fill="#fdfbf4"/><rect x="18" y="24" width="24" height="12" rx="6" fill="#e5a53b"/></svg></div>
//               <div className="gallery-item"><svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#e2b479"/><circle cx="30" cy="30" r="22" fill="#fdfbf4"/><circle cx="30" cy="30" r="10" fill="#c6842a"/></svg></div>
//             </div>
//             <a href="#" className="link-arrow">See What Our Customers Love
//               <svg className="icon" viewBox="0 0 24 24" style={{width: '12px', height: '12px'}}><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//             </a>
//           </div>

//         </div>
//       </section>


//       <section className="sell-buy" id="partners">
//         <div className="container sell-buy-grid">

//           <div className="card sell">
//             <h3>Sell Anmol.</h3>
//             <p>Own a grocery store, supermarket, café, hotel or restaurant? Let's talk eggs.</p>
//             <ul className="icon-row">
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M3 9l1-5h16l1 5M4 9v10h16V9M4 9h16"/></svg></span>Retail Store Supply</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>Bulk Orders</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/></svg></span>HoReCa Enquiries</li>
//               <li><span className="icon-circle"><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="13" width="7" height="7"/><rect x="14" y="13" width="7" height="7"/><rect x="8" y="3" width="8" height="7"/></svg></span>Distribution Partnerships</li>
//             </ul>
//             <a href="#" className="btn btn-dark-sm">Become a Partner
//               <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//             </a>
//           </div>

//           <div className="card buy">
//             <h3>Buy Anmol Near You.</h3>
//             <p>Enter your PIN code to check availability.</p>
//             <form className="pin-form" onSubmit={(e) => e.preventDefault()}>
//               <input type="text" placeholder="Enter PIN Code" />
//               <button className="btn btn-gold" type="submit">Check +</button>
//             </form>
//             <div className="or-divider">Or order directly on</div>
//             <div className="platforms">
//               <span className="platform-badge blinkit">blinkit</span>
//               <span className="platform-badge zepto">zepto</span>
//               <span className="platform-badge swiggy">Swiggy Instamart</span>
//             </div>
//           </div>

//           <div className="basket-visual">
//             <svg viewBox="0 0 400 300" width="100%" height="100%">
//               <rect width="400" height="300" fill="#e9dfc4"/>
//               <ellipse cx="200" cy="260" rx="150" ry="16" fill="#242f17" opacity="0.08"/>
//               <path d="M110 150 L290 150 L270 250 Q200 270 130 250 Z" fill="#e9d3a3" stroke="#c9ad74" strokeWidth="2"/>
//               <g stroke="#c9ad74" strokeWidth="1.5" opacity="0.6">
//                 <path d="M118 165 L282 165 M122 185 L278 185 M128 205 L272 205 M134 225 L266 225"/>
//                 <path d="M140 150 L128 250 M170 150 L162 254 M200 150 L200 256 M230 150 L238 254 M260 150 L272 250"/>
//               </g>
//               <path d="M140 150 Q200 90 260 150" fill="none" stroke="#8a6a45" strokeWidth="6"/>
//               <g>
//                 <ellipse cx="150" cy="145" rx="17" ry="21" fill="#dba86b" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="180" cy="135" rx="17" ry="21" fill="#e2b479" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="210" cy="140" rx="17" ry="21" fill="#dba86b" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="240" cy="132" rx="17" ry="21" fill="#e2b479" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="165" cy="120" rx="17" ry="21" fill="#e2b479" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="195" cy="112" rx="17" ry="21" fill="#dba86b" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="225" cy="118" rx="17" ry="21" fill="#e2b479" stroke="#b9855a" strokeWidth="1.5"/>
//                 <ellipse cx="255" cy="150" rx="17" ry="21" fill="#dba86b" stroke="#b9855a" strokeWidth="1.5"/>
//               </g>
//               <g stroke="#7a9a5f" strokeWidth="3" strokeLinecap="round" opacity="0.7">
//                 <path d="M120 100 q10 -20 5 -35"/><path d="M280 105 q-8 -18 0 -32"/>
//               </g>
//             </svg>
//           </div>

//         </div>
//       </section>


//       <section className="yolk-report" id="yolk">
//         <div className="container">
//           <div className="yolk-header">
//             <div>
//               <h3>The Yolk Report</h3>
//               <p>Tips, facts, recipes &amp; more egg-citement!</p>
//               <a href="#" className="btn btn-dark-sm">Explore the Blog
//                 <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
//               </a>
//             </div>
//             <div className="carousel-arrows">
//               <button aria-label="Previous" onClick={() => scrollCarousel(-1)}>←</button>
//               <button aria-label="Next" onClick={() => scrollCarousel(1)}>→</button>
//             </div>
//           </div>

//           <div className="blog-carousel" ref={carouselRef}>
//             <div className="blog-card">
//               <svg className="blog-thumb" viewBox="0 0 220 130" width="100%" height="130"><rect width="220" height="130" fill="#e7cf9c"/><circle cx="110" cy="65" r="40" fill="#fdfbf4"/><ellipse cx="90" cy="60" rx="12" ry="15" fill="#8a5a2f"/><ellipse cx="120" cy="60" rx="12" ry="15" fill="#dba86b"/></svg>
//               <h4>Are Brown Eggs Actually Better?</h4>
//             </div>
//             <div className="blog-card">
//               <svg className="blog-thumb" viewBox="0 0 220 130" width="100%" height="130"><rect width="220" height="130" fill="#c9a876"/><circle cx="110" cy="65" r="40" fill="#fdfbf4"/><circle cx="95" cy="60" r="10" fill="#e5a53b"/><circle cx="120" cy="70" r="10" fill="#e5a53b"/><circle cx="105" cy="80" r="10" fill="#e5a53b"/></svg>
//               <h4>6 Quick &amp; Easy Egg Recipes</h4>
//             </div>
//             <div className="blog-card">
//               <svg className="blog-thumb" viewBox="0 0 220 130" width="100%" height="130"><rect width="220" height="130" fill="#dba86b"/><circle cx="110" cy="65" r="40" fill="#242f17"/><circle cx="110" cy="65" r="16" fill="#e5a53b"/></svg>
//               <h4>How Many Eggs Can You Eat Daily?</h4>
//             </div>
//             <div className="blog-card">
//               <svg className="blog-thumb" viewBox="0 0 220 130" width="100%" height="130"><rect width="220" height="130" fill="#b9855a"/><circle cx="110" cy="65" r="40" fill="#fdfbf4"/><path d="M90 60l40 10M130 60l-40 10" stroke="#242f17" strokeWidth="3"/></svg>
//               <h4>Egg Myths We Need to Crack</h4>
//             </div>
//             <div className="blog-card">
//               <svg className="blog-thumb" viewBox="0 0 220 130" width="100%" height="130"><rect width="220" height="130" fill="#e2b479"/><rect x="75" y="35" width="70" height="55" rx="6" fill="#fdfbf4"/><ellipse cx="95" cy="62" rx="9" ry="11" fill="#dba86b"/><ellipse cx="115" cy="62" rx="9" ry="11" fill="#e2b479"/></svg>
//               <h4>How to Store Eggs the Right Way</h4>
//             </div>
//           </div>
//         </div>
//       </section>


//       <footer id="contact">
//         <div className="container footer-grid">
//           <div className="footer-brand">
//             <a className="logo" href="#">
//               <svg className="logo-mark" viewBox="0 0 60 60">
//                 <circle cx="30" cy="30" r="29" fill="#e5a53b"/>
//                 <ellipse cx="27" cy="35" rx="13" ry="12" fill="#242f17"/>
//                 <circle cx="34" cy="22" r="9" fill="#242f17"/>
//                 <path d="M42 20l6 2-5 3z" fill="#c6842a"/>
//               </svg>
//               <span>
//                 <span className="logo-name">ANMOL <em>EGG</em></span>
//                 <span className="logo-tagline">Aashirwad Appka, Zimmedari Hamari.</span>
//                 <span className="logo-est">— Est. 2014 —</span>
//               </span>
//             </a>
//             <p className="desc">Farm fresh eggs, ethically raised and hygienically packed — bringing a little something anmol to every morning.</p>
//           </div>
//           <div className="footer-col">
//             <h4>Quick Links</h4>
//             <ul>
//               <li><a href="#">Home</a></li>
//               <li><a href="#story">Our Story</a></li>
//               <li><a href="#process">Our Process</a></li>
//               <li><a href="#products">Our Products</a></li>
//               <li><a href="#yolk">The Yolk Report</a></li>
//             </ul>
//           </div>
//           <div className="footer-col">
//             <h4>Help</h4>
//             <ul>
//               <li><a href="#">FAQs</a></li>
//               <li><a href="#">Shipping &amp; Delivery</a></li>
//               <li><a href="#">Returns &amp; Refunds</a></li>
//               <li><a href="#">Privacy Policy</a></li>
//               <li><a href="#">Terms &amp; Conditions</a></li>
//             </ul>
//           </div>
//           <div className="footer-col">
//             <h4>Get In Touch</h4>
//             <ul className="footer-contact">
//               <li><svg className="icon" viewBox="0 0 24 24"><path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13z"/><circle cx="12" cy="9" r="2.4"/></svg> Aashirwad Farm, Local Area, India</li>
//               <li><svg className="icon" viewBox="0 0 24 24"><path d="M4 4l4-1 2 5-2 1a12 12 0 0 0 6 6l1-2 5 2-1 4c-8 1-15-6-15-15z"/></svg> +91 98765 43210</li>
//               <li><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 6l9 7 9-7"/></svg> hello@anmol.eggs</li>
//               <li><svg className="icon" viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L4 20l1-4.4A8.5 8.5 0 1 1 21 11.5z"/></svg> Order on WhatsApp</li>
//             </ul>
//           </div>
//           <div className="footer-col">
//             <h4>Follow Us</h4>
//             <div className="footer-social">
//               <a href="#" aria-label="Instagram"><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></a>
//               <a href="#" aria-label="Facebook"><svg className="icon" viewBox="0 0 24 24"><path d="M14 9h3V6h-3c-2 0-3.5 1.5-3.5 3.5V11H8v3h2.5v7h3v-7H16l.5-3h-3V9.8c0-.5.3-.8.8-.8z"/></svg></a>
//             </div>
//           </div>
//         </div>
//         <div className="footer-bottom">© 2026 Anmol Egg. All rights reserved.</div>
//       </footer>



//     </div>
//   );
// }
// // import { useState } from 'react'
// // import reactLogo from './assets/react.svg'
// // import viteLogo from './assets/vite.svg'
// // import heroImg from './assets/hero.png'
// // import './App.css'

// // function App() {
// //   return (
// //     <div>
// //       <h1>Anmol</h1>
// //       <p>Farm fresh eggs delivered to Your Doorstep</p>
// //       <button>Order Now</button>
// //     </div>
// //   );
// //   // const [count, setCount] = useState(0)

// //   // IMP       ->      FUCKKKK Keep this in mind, either use router lib or use state
// //   // used for switching tabs -> default is Home currently
// //   // const [activeTab, setActiveTab] = useState('home'); // "home" is default
// //   // <div>
// //   //   {/* Tab buttons */}
// //   //   <nav>
// //   //     <button onClick={() => setActiveTab('home')}>Home</button>
// //   //     <button onClick={() => setActiveTab('store')}>Store</button>
// //   //     <button onClick={() => setActiveTab('report')}>Your Report</button>
// //   //   </nav>

// //   //   {/* Show content based on active tab */}
// //   //   {activeTab === 'home' && <Home />}
// //   //   {activeTab === 'store' && <Store />}
// //   //   {activeTab === 'report' && <Report />}
// //   // </div>
// //   // return (
// //   //   <>
// //   //     <section id="center">
// //   //       <div className="hero">
// //   //         <img src={heroImg} className="base" width="170" height="179" alt="" />
// //   //         <img src={reactLogo} className="framework" alt="React logo" />
// //   //         <img src={viteLogo} className="vite" alt="Vite logo" />
// //   //       </div>
// //   //       <div>
// //   //         <h1>Get started</h1>
// //   //         <p>
// //   //           Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
// //   //         </p>
// //   //       </div>
// //   //       <button
// //   //         type="button"
// //   //         className="counter"
// //   //         onClick={() => setCount((count) => count + 1)}
// //   //       >
// //   //         Count is {count}
// //   //       </button>
// //   //     </section>

// //   //     <div className="ticks"></div>

// //   //     <section id="next-steps">
// //   //       <div id="docs">
// //   //         <svg className="icon" role="presentation" aria-hidden="true">
// //   //           <use href="/icons.svg#documentation-icon"></use>
// //   //         </svg>
// //   //         <h2>Documentation</h2>
// //   //         <p>Your questions, answered</p>
// //   //         <ul>
// //   //           <li>
// //   //             <a href="https://vite.dev/" target="_blank">
// //   //               <img className="logo" src={viteLogo} alt="" />
// //   //               Explore Vite
// //   //             </a>
// //   //           </li>
// //   //           <li>
// //   //             <a href="https://react.dev/" target="_blank">
// //   //               <img className="button-icon" src={reactLogo} alt="" />
// //   //               Learn more
// //   //             </a>
// //   //           </li>
// //   //         </ul>
// //   //       </div>
// //   //       <div id="social">
// //   //         <svg className="icon" role="presentation" aria-hidden="true">
// //   //           <use href="/icons.svg#social-icon"></use>
// //   //         </svg>
// //   //         <h2>Connect with us</h2>
// //   //         <p>Join the Vite community</p>
// //   //         <ul>
// //   //           <li>
// //   //             <a href="https://github.com/vitejs/vite" target="_blank">
// //   //               <svg
// //   //                 className="button-icon"
// //   //                 role="presentation"
// //   //                 aria-hidden="true"
// //   //               >
// //   //                 <use href="/icons.svg#github-icon"></use>
// //   //               </svg>
// //   //               GitHub
// //   //             </a>
// //   //           </li>
// //   //           <li>
// //   //             <a href="https://chat.vite.dev/" target="_blank">
// //   //               <svg
// //   //                 className="button-icon"
// //   //                 role="presentation"
// //   //                 aria-hidden="true"
// //   //               >
// //   //                 <use href="/icons.svg#discord-icon"></use>
// //   //               </svg>
// //   //               Discord
// //   //             </a>
// //   //           </li>
// //   //           <li>
// //   //             <a href="https://x.com/vite_js" target="_blank">
// //   //               <svg
// //   //                 className="button-icon"
// //   //                 role="presentation"
// //   //                 aria-hidden="true"
// //   //               >
// //   //                 <use href="/icons.svg#x-icon"></use>
// //   //               </svg>
// //   //               X.com
// //   //             </a>
// //   //           </li>
// //   //           <li>
// //   //             <a href="https://bsky.app/profile/vite.dev" target="_blank">
// //   //               <svg
// //   //                 className="button-icon"
// //   //                 role="presentation"
// //   //                 aria-hidden="true"
// //   //               >
// //   //                 <use href="/icons.svg#bluesky-icon"></use>
// //   //               </svg>
// //   //               Bluesky
// //   //             </a>
// //   //           </li>
// //   //         </ul>
// //   //       </div>
// //   //     </section>

// //   //     <div className="ticks"></div>
// //   //     <section id="spacer"></section>
// //   //   </>
// //   // )
// // }

// // export default App
