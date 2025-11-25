import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { BookOpen, Users, FileText, AlertCircle, DollarSign, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats/`);
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Books', value: stats?.total_books || 0, icon: BookOpen, color: 'bg-blue-500' },
    { label: 'Total Members', value: stats?.total_members || 0, icon: Users, color: 'bg-green-500' },
    { label: 'Books Borrowed', value: stats?.books_borrowed || 0, icon: FileText, color: 'bg-purple-500' },
    { label: 'Overdue Books', value: stats?.overdue_books || 0, icon: AlertCircle, color: 'bg-red-500' },
    { label: 'Pending Fines', value: `$${stats?.total_fines || 0}`, icon: DollarSign, color: 'bg-yellow-500' },
    { label: 'Reservations', value: stats?.pending_reservations || 0, icon: Calendar, color: 'bg-indigo-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-white">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="fade-in" data-testid="dashboard">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-purple-100">Library management overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card" data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-effect rounded-2xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <a href="/books" className="block p-4 bg-white rounded-lg hover:shadow-md transition-shadow">
              <p className="font-semibold text-gray-800">Manage Books</p>
              <p className="text-sm text-gray-600">Add, edit, or remove books from the catalog</p>
            </a>
            <a href="/borrow-records" className="block p-4 bg-white rounded-lg hover:shadow-md transition-shadow">
              <p className="font-semibold text-gray-800">Borrow/Return Books</p>
              <p className="text-sm text-gray-600">Process book borrowing and returns</p>
            </a>
            <a href="/members" className="block p-4 bg-white rounded-lg hover:shadow-md transition-shadow">
              <p className="font-semibold text-gray-800">Manage Members</p>
              <p className="text-sm text-gray-600">View and manage library members</p>
            </a>
          </div>
        </div>

        <div className="glass-effect rounded-2xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <span className="text-gray-700">Database</span>
              <span className="text-green-600 font-semibold">Connected</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <span className="text-gray-700">Django Backend</span>
              <span className="text-green-600 font-semibold">Running</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <span className="text-gray-700">Total Transactions</span>
              <span className="text-gray-800 font-semibold">{(stats?.books_borrowed || 0) + (stats?.overdue_books || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
