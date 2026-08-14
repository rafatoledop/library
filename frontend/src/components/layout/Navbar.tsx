import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Library, LayoutDashboard, Bookmark, LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';

  const navLinks = [
    {
      name: 'Catálogo',
      path: '/catalog',
      icon: <Library className="w-4 h-4" />,
      show: true,
    },
    {
      name: 'Mis Préstamos',
      path: '/my-loans',
      icon: <Bookmark className="w-4 h-4" />,
      show: true,
    },
    {
      name: 'Administración',
      path: '/admin',
      icon: <LayoutDashboard className="w-4 h-4" />,
      show: isAdmin,
    },
  ];

  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-6">
            <Link to="/catalog" className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span>BiblioTech</span>
            </Link>

            {isAuthenticated && (
              <nav className="flex items-center gap-1">
                {navLinks
                  .filter((link) => link.show)
                  .map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        {link.icon}
                        {link.name}
                      </Link>
                    );
                  })}
              </nav>
            )}
          </div>

          {/* User profile & Logout */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-medium hidden sm:inline">
                    {user?.email}
                  </span>
                  <Badge variant={isAdmin ? 'danger' : 'info'} size="sm">
                    {user?.role}
                  </Badge>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  title="Cerrar sesión"
                  className="text-slate-500 hover:text-rose-600 p-1.5"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Link to="/login">
                <Button variant="primary" size="sm">
                  Iniciar Sesión
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
