import { Link, useLocation } from 'react-router-dom';

const TopBar = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Logo/Title */}
        <div className="font-bold text-blue-800 text-lg">
          DocuCheck Analytics
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-8">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors duration-150 ${
              isActive('/') && location.pathname === '/'
                ? 'text-blue-800'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/documenti"
            className={`text-sm font-medium transition-colors duration-150 ${
              isActive('/documenti')
                ? 'text-blue-800'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Documenti
          </Link>
          <Link
            to="/regole"
            className={`text-sm font-medium transition-colors duration-150 ${
              isActive('/regole')
                ? 'text-blue-800'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Regole
          </Link>
          <Link
            to="/impostazioni"
            className={`text-sm font-medium transition-colors duration-150 ${
              isActive('/impostazioni')
                ? 'text-blue-800'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Impostazioni
          </Link>
        </nav>

        {/* User Avatar */}
        <div className="w-10 h-10 rounded-full bg-blue-800 text-white flex items-center justify-center text-sm font-semibold">
          BM
        </div>
      </div>
    </header>
  );
};

export default TopBar;

// Made with Bob
