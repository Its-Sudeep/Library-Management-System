from rest_framework import serializers
from .models import User, Category, Book, BorrowRecord, Reservation, Fine
from datetime import datetime, timedelta

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'address', 'membership_date', 'is_active_member']
        read_only_fields = ['id', 'membership_date']

class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role', 'phone', 'address']
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class CategorySerializer(serializers.ModelSerializer):
    books_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at', 'books_count']
        read_only_fields = ['id', 'created_at']
    
    def get_books_count(self, obj):
        return obj.books.count()

class BookSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    is_available = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'isbn', 'publisher', 'publication_date', 'category', 'category_name', 
                  'description', 'cover_image', 'total_copies', 'available_copies', 'shelf_location', 
                  'is_available', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class BorrowRecordSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    member_name = serializers.CharField(source='member.get_full_name', read_only=True)
    member_username = serializers.CharField(source='member.username', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    days_overdue = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = BorrowRecord
        fields = ['id', 'book', 'book_title', 'member', 'member_name', 'member_username', 
                  'borrow_date', 'due_date', 'return_date', 'status', 'remarks', 'is_overdue', 'days_overdue']
        read_only_fields = ['id', 'borrow_date', 'is_overdue', 'days_overdue']
    
    def create(self, validated_data):
        book = validated_data['book']
        if book.available_copies <= 0:
            raise serializers.ValidationError("This book is not available for borrowing.")
        
        if not validated_data.get('due_date'):
            validated_data['due_date'] = datetime.now() + timedelta(days=14)
        
        borrow_record = BorrowRecord.objects.create(**validated_data)
        book.available_copies -= 1
        book.save()
        
        return borrow_record

class ReservationSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    member_name = serializers.CharField(source='member.get_full_name', read_only=True)
    
    class Meta:
        model = Reservation
        fields = ['id', 'book', 'book_title', 'member', 'member_name', 'reservation_date', 'status', 'fulfilled_date']
        read_only_fields = ['id', 'reservation_date']

class FineSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='borrow_record.book.title', read_only=True)
    member_name = serializers.CharField(source='borrow_record.member.get_full_name', read_only=True)
    
    class Meta:
        model = Fine
        fields = ['id', 'borrow_record', 'book_title', 'member_name', 'amount', 'status', 'created_at', 'paid_date', 'remarks']
        read_only_fields = ['id', 'created_at']

class DashboardStatsSerializer(serializers.Serializer):
    total_books = serializers.IntegerField()
    total_members = serializers.IntegerField()
    books_borrowed = serializers.IntegerField()
    overdue_books = serializers.IntegerField()
    total_fines = serializers.DecimalField(max_digits=10, decimal_places=2)
    pending_reservations = serializers.IntegerField()
