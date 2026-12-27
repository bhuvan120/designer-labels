import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import FloatingWhatsApp from './components/FloatingWhatsApp.jsx'
import Home from './pages/Home.jsx'
import Collections from './pages/Collections.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Admin from './pages/Admin.jsx'
import { useStore } from './context/StoreContext.jsx'

function App() {
  const { pathname, search } = useStore()

  const renderPage = () => {
    if (pathname.startsWith('/products/')) {
      const productId = pathname.replace('/products/', '').split('/')[0]
      return <ProductDetail key={productId} productId={productId} />
    }

    switch (pathname) {
      case '/admin':
        return <Admin />
      case '/products':
        return <Collections key={search} />
      case '/about':
        return <About />
      case '/contact':
        return <Contact />
      case '/':
      default:
        return <Home />
    }
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  )
}

export default App
