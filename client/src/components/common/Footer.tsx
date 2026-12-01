import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-900/50 bg-emerald-950 text-white">
      {/* Compact Bottom Bar */}
      <div className="bg-emerald-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-4 text-xs text-emerald-300/80 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} University FindBack. ASTU. All rights reserved.</p>
          <p className="italic text-emerald-200/80 text-[11px]">
            Together, keeping our ASTU community connected.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/about" className="hover:text-white transition">
              About
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
