import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Calendar, Check, X } from 'lucide-react';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ book: '', member: '' });

  useEffect(() => {
    fetchReservations();
    fetchBooks();
    fetchMembers();
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await axios.get(`${API}/reservations/`);
      setReservations(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch reservations');
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await axios.get(`${API}/books/`);
      setBooks(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to fetch books');
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API}/users/members/`);
      setMembers(response.data);
    } catch (error) {
      console.error('Failed to fetch members');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/reservations/`, formData);
      toast.success('Reservation created successfully');
      setDialogOpen(false);
      resetForm();
      fetchReservations();
    } catch (error) {
      toast.error('Failed to create reservation');
    }
  };

  const handleFulfill = async (id) => {
    try {
      await axios.post(`${API}/reservations/${id}/fulfill/`);
      toast.success('Reservation fulfilled successfully');
      fetchReservations();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to fulfill reservation');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      try {
        await axios.post(`${API}/reservations/${id}/cancel/`);
        toast.success('Reservation cancelled successfully');
        fetchReservations();
      } catch (error) {
        toast.error('Failed to cancel reservation');
      }
    }
  };

  const resetForm = () => {
    setFormData({ book: '', member: '' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'fulfilled': return 'text-green-600 bg-green-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-orange-600 bg-orange-50';
    }
  };

  return (
    <div className="fade-in" data-testid="reservations-page">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Reservations</h1>
          <p className="text-purple-100">Manage book reservations</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="add-reservation-btn" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Reservation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Reservation</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="reservation-form">
              <div>
                <Label htmlFor="book">Select Book *</Label>
                <Select value={formData.book} onValueChange={(value) => setFormData({...formData, book: value})}>
                  <SelectTrigger data-testid="select-book">
                    <SelectValue placeholder="Choose a book" />
                  </SelectTrigger>
                  <SelectContent>
                    {books.map((book) => (
                      <SelectItem key={book.id} value={book.id.toString()}>
                        {book.title} - {book.author}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="member">Select Member *</Label>
                <Select value={formData.member} onValueChange={(value) => setFormData({...formData, member: value})}>
                  <SelectTrigger data-testid="select-member">
                    <SelectValue placeholder="Choose a member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.first_name} {member.last_name} (@{member.username})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" data-testid="submit-reservation-btn" className="w-full btn-primary">
                Create Reservation
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-effect rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Book</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Member</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Reservation Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id} className="border-b hover:bg-gray-50" data-testid="reservation-row">
                  <td className="py-3 px-4">{reservation.book_title}</td>
                  <td className="py-3 px-4">{reservation.member_name}</td>
                  <td className="py-3 px-4">{new Date(reservation.reservation_date).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(reservation.status)}`}>
                      {reservation.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {reservation.status === 'pending' && (
                        <>
                          <Button
                            data-testid="fulfill-reservation-btn"
                            onClick={() => handleFulfill(reservation.id)}
                            size="sm"
                            className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Check className="w-4 h-4" /> Fulfill
                          </Button>
                          <Button
                            data-testid="cancel-reservation-btn"
                            onClick={() => handleCancel(reservation.id)}
                            size="sm"
                            variant="outline"
                            className="flex items-center gap-1 text-red-600 border-red-300 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" /> Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {reservations.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No reservations found</p>
          </div>
        )}
      </div>
    </div>
  );
}
