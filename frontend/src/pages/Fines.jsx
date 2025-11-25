import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { DollarSign, Check, X } from 'lucide-react';

export default function Fines() {
  const [fines, setFines] = useState([]);

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    try {
      const response = await axios.get(`${API}/fines/`);
      setFines(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch fines');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await axios.post(`${API}/fines/${id}/mark_paid/`);
      toast.success('Fine marked as paid');
      fetchFines();
    } catch (error) {
      toast.error('Failed to mark fine as paid');
    }
  };

  const handleWaive = async (id) => {
    if (window.confirm('Are you sure you want to waive this fine?')) {
      try {
        await axios.post(`${API}/fines/${id}/waive/`, { remarks: 'Fine waived by admin' });
        toast.success('Fine waived successfully');
        fetchFines();
      } catch (error) {
        toast.error('Failed to waive fine');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-50';
      case 'waived': return 'text-blue-600 bg-blue-50';
      default: return 'text-red-600 bg-red-50';
    }
  };

  const totalPending = fines
    .filter(f => f.status === 'pending')
    .reduce((sum, f) => sum + parseFloat(f.amount), 0);

  return (
    <div className="fade-in" data-testid="fines-page">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-white mb-2">Fines</h1>
        <p className="text-purple-100">Manage overdue fines</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total Pending Fines</p>
              <p className="text-3xl font-bold text-gray-800">${totalPending.toFixed(2)}</p>
            </div>
            <div className="bg-red-500 p-3 rounded-xl">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total Fines</p>
              <p className="text-3xl font-bold text-gray-800">{fines.length}</p>
            </div>
            <div className="bg-purple-500 p-3 rounded-xl">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Paid Fines</p>
              <p className="text-3xl font-bold text-gray-800">{fines.filter(f => f.status === 'paid').length}</p>
            </div>
            <div className="bg-green-500 p-3 rounded-xl">
              <Check className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-effect rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Book</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Member</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Created Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fines.map((fine) => (
                <tr key={fine.id} className="border-b hover:bg-gray-50" data-testid="fine-row">
                  <td className="py-3 px-4">{fine.book_title}</td>
                  <td className="py-3 px-4">{fine.member_name}</td>
                  <td className="py-3 px-4 font-semibold">${parseFloat(fine.amount).toFixed(2)}</td>
                  <td className="py-3 px-4">{new Date(fine.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(fine.status)}`}>
                      {fine.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {fine.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          data-testid="mark-paid-btn"
                          onClick={() => handleMarkPaid(fine.id)}
                          size="sm"
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Check className="w-4 h-4" /> Mark Paid
                        </Button>
                        <Button
                          data-testid="waive-fine-btn"
                          onClick={() => handleWaive(fine.id)}
                          size="sm"
                          variant="outline"
                          className="flex items-center gap-1 text-blue-600 border-blue-300 hover:bg-blue-50"
                        >
                          <X className="w-4 h-4" /> Waive
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {fines.length === 0 && (
          <div className="text-center py-12">
            <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No fines found</p>
          </div>
        )}
      </div>
    </div>
  );
}
