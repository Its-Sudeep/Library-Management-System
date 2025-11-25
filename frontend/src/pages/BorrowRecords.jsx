import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, FileText, Check } from 'lucide-react';

export default function BorrowRecords() {
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    book: '',
    member: '',
    due_date: ''
  });

  useEffect(() => {
    fetchRecords();
    fetchBooks();
    fetchMembers();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await axios.get(`${API}/borrow-records/`);
      setRecords(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch borrow records');
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await axios.get(`${API}/books/available/`);
      setBooks(response.data);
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
      const dueDate = formData.due_date || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      await axios.post(`${API}/borrow-records/`, {
        ...formData,
        due_date: dueDate
      });
      toast.success('Book borrowed successfully');
      setDialogOpen(false);
      resetForm();
      fetchRecords();
      fetchBooks();
    } catch (error) {
      toast.error(error.response?.data?.non_field_errors?.[0] || 'Failed to borrow book');
    }
  };

  const handleReturn = async (id) => {
    try {
      await axios.post(`${API}/borrow-records/${id}/return_book/`);
      toast.success('Book returned successfully');
      fetchRecords();
      fetchBooks();
    } catch (error) {
      toast.error('Failed to return book');
    }
  };

  const resetForm = () => {
    setFormData({ book: '', member: '', due_date: '' });
  };

  const getStatusColor = (record) => {
    if (record.status === 'returned') return 'text-green-600 bg-green-50';
    if (record.is_overdue) return 'text-red-600 bg-red-50';
    return 'text-orange-600 bg-orange-50';
  };

  return (
    <div className="fade-in" data-testid="borrow-records-page">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Borrow Records</h1>
          <p className="text-purple-100">Track book borrowing and returns</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="borrow-book-btn" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Borrow Book
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Borrow a Book</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="borrow-form">
              <div>
                <Label htmlFor="book">Select Book *</Label>
                <Select value={formData.book} onValueChange={(value) => setFormData({...formData, book: value})}>
                  <SelectTrigger data-testid="select-book">
                    <SelectValue placeholder="Choose a book" />
                  </SelectTrigger>
                  <SelectContent>
                    {books.map((book) => (
                      <SelectItem key={book.id} value={book.id.toString()}>
                        {book.title} - {book.author} (Available: {book.available_copies})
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
              <div>
                <Label htmlFor="due_date">Due Date (Optional - defaults to 14 days)</Label>
                <input
                  id="due_date"
                  data-testid="due-date-input"
                  type="date"
                  className="w-full p-2 border rounded-md"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                />
              </div>
              <Button type="submit" data-testid="submit-borrow-btn" className="w-full btn-primary">
                Borrow Book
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
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Borrow Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Due Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Return Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b hover:bg-gray-50" data-testid="borrow-record">
                  <td className="py-3 px-4">{record.book_title}</td>
                  <td className="py-3 px-4">{record.member_username}</td>
                  <td className="py-3 px-4">{new Date(record.borrow_date).toLocaleDateString()}</td>
                  <td className="py-3 px-4">{new Date(record.due_date).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    {record.return_date ? new Date(record.return_date).toLocaleDateString() : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(record)}`}>
                      {record.is_overdue ? 'Overdue' : record.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {record.status !== 'returned' && (
                      <Button
                        data-testid="return-book-btn"
                        onClick={() => handleReturn(record.id)}
                        size="sm"
                        className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Check className="w-4 h-4" /> Return
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {records.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No borrow records found</p>
          </div>
        )}
      </div>
    </div>
  );
}
