import React, {
  useState,
  useEffect,
  createContext
} from 'react';

import {
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate
} from 'react-router-dom';

import {
  ShoppingBag,
  Search,
  UserRound,
  Menu
} from 'lucide-react';

import { api, ctx, msg, formData } from './shared.jsx';

import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import Detail from './pages/Detail.jsx';
import Categories from './pages/Categories.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Gate from './pages/Gate.jsx';
import Auth from './pages/Auth.jsx';
import Account from './pages/Account.jsx';
import Orders from './pages/Orders.jsx';
import Order from './pages/Order.jsx';
import Contact from './pages/Contact.jsx';
import About from './pages/About.jsx';
import Admin from './admin.jsx';

const Shell = () => {
  const [user, setUser] = useState(undefined);
  const [cart, setCart] = useState([]);
  const [cartState, setCartState] = useState({});
  const [note, setNote] = useState('');
  const [menu, setMenu] = useState(false);

  const nav = useNavigate();
  const loc = useLocation();

  // Check logged-in user
  useEffect(() => {
    let active = true;

    api.get('/users/me')
      .then((r) => {
        if (active) setUser(r.data);
      })
      .catch(() => {
        if (active) setUser(null);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load cart
  useEffect(() => {
    let current = true;

    if (user) {
      api.get('/cart')
        .then((r) => {
          if (current) {
            setCart(r.data);
            setCartState({ user });
          }
        })
        .catch((e) => {
          if (current) {
            setCartState({
              user,
              error: msg(e)
            });
          }
        });
    } else {
      setCart([]);
      setCartState({});
    }

    return () => {
      current = false;
    };
  }, [user]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenu(false);
  }, [loc.pathname]);

  // Toast notification
  useEffect(() => {
    if (note) {
      const t = setTimeout(() => setNote(''), 4200);
      return () => clearTimeout(t);
    }
  }, [note]);

  // Update cart quantity
  const change = async (id, quantity, increment = false) => {
    try {
      const r = await api.put('/cart/' + id, {
        quantity,
        increment
      });

      setCart(r.data);
    } catch (e) {
      setNote(msg(e));
    }
  };

  // Search products
  const search = (e) => {
    e.preventDefault();

    const q = (formData(e).q || '').trim();

    nav('/products' + (q ? '?q=' + encodeURIComponent(q) : ''));

    setMenu(false);
  };

  const cartCount = cart.reduce((n, x) => n + (Number(x.quantity) || 0), 0);

  return (
    <ctx.Provider
      value={{
        user,
        setUser,
        cart,
        setCart,
        change,
        setNote,
        cartState
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="topline">
        THE EVERYDAY EDIT <span>•</span> THOUGHTFULLY SELECTED
      </div>

      <header className="nav wrap">

        {/* Logo */}
        <Link className="brand" to="/">
          <ShoppingBag size={23} />
          ShopEase<span>.</span>
        </Link>

        {/* Mobile menu */}
        <button
          type="button"
          className="menubtn icon"
          aria-label="Toggle menu"
          aria-expanded={menu}
          onClick={() => setMenu((prev) => !prev)}
        >
          <Menu />
        </button>

        {/* Navigation */}
        <nav className={menu ? 'navlinks expanded' : 'navlinks'}>
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/products">Shop</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>

        {/* Search */}
        <form className="search" onSubmit={search}>
          <input
            aria-label="Search products"
            name="q"
            placeholder="Search products"
          />

          <button type="submit" aria-label="Search">
            <Search size={18} />
          </button>
        </form>

        {/* Account */}
        <Link className="icon" aria-label="Account" to="/account">
          <UserRound size={21} />
        </Link>

        {/* Cart */}
        <Link
          className="icon bag"
          aria-label={`Cart, ${cartCount} items`}
          to="/cart"
        >
          <ShoppingBag size={21} />

          <b>{cartCount}</b>
        </Link>

      </header>

      {/* Main content */}
      <main id="main" className="wrap">
        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/products" element={<Catalog />} />

          <Route path="/products/:id" element={<Detail />} />

          <Route path="/categories" element={<Categories />} />

          <Route path="/cart" element={<Cart />} />

          <Route
            path="/checkout"
            element={<Gate><Checkout /></Gate>}
          />

          <Route
            path="/login"
            element={<Auth key="login" />}
          />

          <Route
            path="/register"
            element={<Auth key="register" register />}
          />

          <Route
            path="/account"
            element={<Gate><Account /></Gate>}
          />

          <Route
            path="/orders"
            element={<Gate><Orders /></Gate>}
          />

          <Route
            path="/orders/:id"
            element={<Gate><Order /></Gate>}
          />

          <Route path="/contact" element={<Contact />} />

          <Route path="/about" element={<About />} />

          <Route
            path="/admin"
            element={<Gate admin><Admin /></Gate>}
          />

          {/* 404 page */}
          <Route
            path="*"
            element={
              <div className="not-found">
                <h1>404</h1>
                <h2>This page is missing.</h2>
                <Link className="button" to="/">
                  Back to home
                </Link>
              </div>
            }
          />

        </Routes>
      </main>

      {/* Footer */}
      <footer>
        <div className="wrap foot">

          <div>
            <Link className="brand" to="/">
              ShopEase<span>.</span>
            </Link>

            <p>Well-designed goods for everyday living.</p>
          </div>

          <div>
            <b>Explore</b>
            <Link to="/products">All products</Link>
            <Link to="/categories">Categories</Link>
          </div>

          <div>
            <b>ShopEase</b>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div>
            <b>Customer</b>
            <Link to="/account">My account</Link>
            <Link to="/orders">My orders</Link>
          </div>

        </div>

        <div className="wrap fine">
          © {new Date().getFullYear()} ShopEase · Demo store · Cash on delivery only
        </div>
      </footer>

      {/* Notification */}
      {note && (
        <div className="toast" role="status">
          {note}
        </div>
      )}

    </ctx.Provider>
  );
};

export default Shell;