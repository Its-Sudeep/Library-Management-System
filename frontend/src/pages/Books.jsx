import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2, Book } from 'lucide-react';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    publication_date: '',
    category: '',
    description: '',
    total_copies: 1,
    available_copies: 1,
    shelf_location: ''
  });

  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await axios.get(`${API}/books/`);
      setBooks(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch books');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories/`);
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to fetch categories');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await axios.put(`${API}/books/${editingBook.id}/`, formData);
        toast.success('Book updated successfully');
      } else {
        await axios.post(`${API}/books/`, formData);
        toast.success('Book added successfully');
      }
      setDialogOpen(false);
      resetForm();
      fetchBooks();
    } catch (error) {
      toast.error(error.response?.data?.isbn?.[0] || 'Failed to save book');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await axios.delete(`${API}/books/${id}/`);
        toast.success('Book deleted successfully');
        fetchBooks();
      } catch (error) {
        toast.error('Failed to delete book');
      }
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publisher: book.publisher,
      publication_date: book.publication_date,
      category: book.category,
      description: book.description,
      total_copies: book.total_copies,
      available_copies: book.available_copies,
      shelf_location: book.shelf_location
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingBook(null);
    setFormData({
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      publication_date: '',
      category: '',
      description: '',
      total_copies: 1,
      available_copies: 1,
      shelf_location: ''
    });
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.isbn.includes(searchTerm);
    const matchesCategory = selectedCategory === 'all' || book.category == selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fade-in" data-testid="books-page">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Books</h1>
          <p className="text-purple-100">Manage library book catalog</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="add-book-btn" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBook ? 'Edit Book' : 'Add New Book'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="book-form">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    data-testid="book-title-input"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="author">Author *</Label>
                  <Input
                    id="author"
                    data-testid="book-author-input"
                    value={formData.author}
                    onChange={(e) => setFormData({...formData, author: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="isbn">ISBN *</Label>
                  <Input
                    id="isbn"
                    data-testid="book-isbn-input"
                    value={formData.isbn}
                    onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="publisher">Publisher *</Label>
                  <Input
                    id="publisher"
                    data-testid="book-publisher-input"
                    value={formData.publisher}
                    onChange={(e) => setFormData({...formData, publisher: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="publication_date">Publication Date *</Label>
                  <Input
                    id="publication_date"
                    data-testid="book-date-input"
                    type="date"
                    value={formData.publication_date}
                    onChange={(e) => setFormData({...formData, publication_date: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category?.toString()} onValueChange={(value) => setFormData({...formData, category: value})}>
                    <SelectTrigger data-testid="book-category-select">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="total_copies">Total Copies *</Label>
                  <Input
                    id="total_copies"
                    data-testid="book-copies-input"
                    type="number"
                    min="1"
                    value={formData.total_copies}
                    onChange={(e) => setFormData({...formData, total_copies: parseInt(e.target.value), available_copies: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="shelf_location">Shelf Location</Label>
                  <Input
                    id="shelf_location"
                    data-testid="book-shelf-input"
                    value={formData.shelf_location}
                    onChange={(e) => setFormData({...formData, shelf_location: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  data-testid="book-description-input"
                  className="w-full p-2 border rounded-md min-h-[80px]"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>
              <Button type="submit" data-testid="save-book-btn" className="w-full btn-primary">
                {editingBook ? 'Update Book' : 'Add Book'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-effect rounded-2xl p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              data-testid="search-books-input"
              placeholder="Search by title, author, or ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-64" data-testid="filter-category-select">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map((book) => (
          <div key={book.id} className="glass-effect rounded-2xl p-6 card-hover" data-testid="book-card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-800 mb-1">{book.title}</h3>
                <p className="text-sm text-gray-600">by {book.author}</p>
              </div>
              <div className="bg-purple-100 p-2 rounded-lg">
                <Book className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-gray-700"><span className="font-semibold">ISBN:</span> {book.isbn}</p>
              <p className="text-gray-700"><span className="font-semibold">Category:</span> {book.category_name || 'N/A'}</p>
              <p className="text-gray-700"><span className="font-semibold">Available:</span> {book.available_copies}/{book.total_copies}</p>
              <p className="text-gray-700"><span className="font-semibold">Shelf:</span> {book.shelf_location || 'N/A'}</p>
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                data-testid="edit-book-btn"
                onClick={() => handleEdit(book)}
                variant="outline"
                size="sm"
                className="flex-1 flex items-center gap-1"
              >
                <Edit className="w-4 h-4" /> Edit
              </Button>
              <Button
                data-testid="delete-book-btn"
                onClick={() => handleDelete(book.id)}
                variant="outline"
                size="sm"
                className="flex-1 flex items-center gap-1 text-red-600 border-red-300 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="glass-effect rounded-2xl p-12 text-center">
          <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No books found</p>
        </div>
      )}
    </div>
  );
}
