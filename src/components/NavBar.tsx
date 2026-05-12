import { Outlet, Link, useLocation } from 'react-router';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Schedule' },
  { to: '/bracket', label: 'Bracket' },
  { to: '/simulator', label: 'Simulator' },
  { to: '/local-guide', label: 'Local Guide' },
];

export function NavBar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled ? 'backdrop-blur-sm shadow-lg' : 'bg-transparent'
        }`}
        style={{
          backgroundColor: isScrolled ? 'rgba(26, 61, 43, 0.95)' : 'transparent',
          borderBottom: isScrolled ? '2px solid var(--tan)' : 'none',
        }}
      >
        <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span
              className="text-[2rem] md:text-[2.5rem] tracking-tight"
              style={{ color: 'var(--gold)', fontFamily: "'Alfa Slab One', serif" }}
            >
              GOL HUB
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="uppercase tracking-wider transition-colors"
                  style={{
                    color: isActive ? 'var(--gold)' : 'var(--off-white)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.875rem',
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X size={24} style={{ color: 'var(--gold)' }} />
            ) : (
              <Menu size={24} style={{ color: 'var(--gold)' }} />
            )}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div
            className="md:hidden border-t"
            style={{ backgroundColor: 'var(--forest-green)', borderColor: 'var(--tan)' }}
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
              {navLinks.map((link) => {
                const isActive =
                  link.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="uppercase tracking-wider py-2 transition-colors"
                    style={{
                      color: isActive ? 'var(--gold)' : 'var(--off-white)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.875rem',
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer
        className="mt-20 py-12 border-t"
        style={{
          backgroundColor: '#0F2318',
          borderColor: 'var(--tan)',
          color: 'var(--off-white)',
        }}
      >
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm opacity-70">GOL HUB — 2026 FIFA World Cup Fan Experience</p>
          <p className="text-xs opacity-50 mt-2">
            Unofficial fan site. Not affiliated with FIFA.
          </p>
        </div>
      </footer>
    </div>
  );
}
