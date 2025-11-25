import { Outlet, Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, FileText, Calendar, DollarSign, Grid, LogOut, LayoutDashboard, FolderOpen } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/books', label: 'Books', icon: BookOpen },
    { path: '/categories', label: 'Categories', icon: FolderOpen },
    { path: '/members', label: 'Members', icon: Users },
    { path: '/borrow-records', label: 'Borrow Records', icon: FileText },
    { path: '/reservations', label: 'Reservations', icon: Calendar },
    { path: '/fines', label: 'Fines', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 glass-effect min-h-screen p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
            <Grid className="w-8 h-8" />
            LibraryHub
          </h1>
          <p className="text-sm text-gray-600 mt-2">Welcome, {user?.first_name || user?.username}</p>
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">{user?.role}</span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive(item.path)
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Button
          data-testid="logout-btn"
          onClick={logout}
          variant="outline"
          className="w-full mt-8 flex items-center gap-2 border-red-300 text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
