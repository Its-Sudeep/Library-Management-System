import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Users, Edit, Eye } from 'lucide-react';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [readingHistory, setReadingHistory] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'member',
    phone: '',
    address: ''
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API}/users/members/`);
      setMembers(response.data);
    } catch (error) {
      toast.error('Failed to fetch members');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/users/`, formData);
      toast.success('Member added successfully');
      setDialogOpen(false);
      resetForm();
      fetchMembers();
    } catch (error) {
      toast.error(error.response?.data?.username?.[0] || 'Failed to add member');
    }
  };

  const viewHistory = async (member) => {
    try {
      const response = await axios.get(`${API}/users/${member.id}/reading_history/`);
      setReadingHistory(response.data);
      setSelectedMember(member);
      setHistoryDialogOpen(true);
    } catch (error) {
      toast.error('Failed to fetch reading history');
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      role: 'member',
      phone: '',
      address: ''
    });
  };

  return (
    <div className="fade-in" data-testid="members-page">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Members</h1>
          <p className="text-purple-100">Manage library members</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="add-member-btn" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="member-form">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    data-testid="member-username-input"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    data-testid="member-email-input"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    data-testid="member-password-input"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role *</Label>
                  <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                    <SelectTrigger data-testid="member-role-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="librarian">Librarian</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    data-testid="member-firstname-input"
                    value={formData.first_name}
                    onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    data-testid="member-lastname-input"
                    value={formData.last_name}
                    onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    data-testid="member-phone-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <textarea
                  id="address"
                  data-testid="member-address-input"
                  className="w-full p-2 border rounded-md min-h-[80px]"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
              <Button type="submit" data-testid="save-member-btn" className="w-full btn-primary">
                Add Member
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <div key={member.id} className="glass-effect rounded-2xl p-6 card-hover" data-testid="member-card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  {member.first_name} {member.last_name}
                </h3>
                <p className="text-sm text-gray-600">@{member.username}</p>
                <span className="inline-block mt-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  {member.role}
                </span>
              </div>
              <div className="bg-purple-100 p-2 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="space-y-1 text-sm mb-4">
              <p className="text-gray-700"><span className="font-semibold">Email:</span> {member.email}</p>
              {member.phone && <p className="text-gray-700"><span className="font-semibold">Phone:</span> {member.phone}</p>}
              <p className="text-gray-700">
                <span className="font-semibold">Joined:</span> {new Date(member.membership_date).toLocaleDateString()}
              </p>
            </div>
            <Button
              data-testid="view-history-btn"
              onClick={() => viewHistory(member)}
              variant="outline"
              size="sm"
              className="w-full flex items-center justify-center gap-1"
            >
              <Eye className="w-4 h-4" /> View History
            </Button>
          </div>
        ))}
      </div>

      {members.length === 0 && (
        <div className="glass-effect rounded-2xl p-12 text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No members found</p>
        </div>
      )}

      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Reading History - {selectedMember?.username}</DialogTitle>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            {readingHistory.length > 0 ? (
              <div className="space-y-3">
                {readingHistory.map((record) => (
                  <div key={record.id} className="p-4 border rounded-lg">
                    <h4 className="font-semibold text-gray-800">{record.book_title}</h4>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                      <p>Borrowed: {new Date(record.borrow_date).toLocaleDateString()}</p>
                      <p>Due: {new Date(record.due_date).toLocaleDateString()}</p>
                      {record.return_date && <p>Returned: {new Date(record.return_date).toLocaleDateString()}</p>}
                      <p className="capitalize">Status: <span className={record.status === 'returned' ? 'text-green-600' : 'text-orange-600'}>{record.status}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-600 py-8">No reading history</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
