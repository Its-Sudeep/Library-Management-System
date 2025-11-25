from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.db.models import Q, Sum, Count
from datetime import datetime, timedelta
from decimal import Decimal

from .models import User, Category, Book, BorrowRecord, Reservation, Fine
from .serializers import (
    UserSerializer, UserCreateSerializer, CategorySerializer, BookSerializer,
    BorrowRecordSerializer, ReservationSerializer, FineSerializer, DashboardStatsSerializer
)

class AuthViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['post'])
    def login(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return Response({
                'message': 'Login successful',
                'user': UserSerializer(user).data
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    
    @action(detail=False, methods=['post'])
    def logout(self, request):
        logout(request)
        return Response({'message': 'Logout successful'})
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer
    
    @action(detail=False, methods=['get'])
    def members(self, request):
        members = User.objects.filter(role='member')
        serializer = UserSerializer(members, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def reading_history(self, request, pk=None):
        user = self.get_object()
        records = BorrowRecord.objects.filter(member=user).select_related('book')
        serializer = BorrowRecordSerializer(records, many=True)
        return Response(serializer.data)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().select_related('category')
    serializer_class = BookSerializer
    
    def get_queryset(self):
        queryset = Book.objects.all().select_related('category')
        
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | 
                Q(author__icontains=search) | 
                Q(isbn__icontains=search)
            )
        
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category_id=category)
        
        available = self.request.query_params.get('available', None)
        if available == 'true':
            queryset = queryset.filter(available_copies__gt=0)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def available(self, request):
        books = Book.objects.filter(available_copies__gt=0).select_related('category')
        serializer = BookSerializer(books, many=True)
        return Response(serializer.data)

class BorrowRecordViewSet(viewsets.ModelViewSet):
    queryset = BorrowRecord.objects.all().select_related('book', 'member')
    serializer_class = BorrowRecordSerializer
    
    def get_queryset(self):
        queryset = BorrowRecord.objects.all().select_related('book', 'member')
        
        member = self.request.query_params.get('member', None)
        if member:
            queryset = queryset.filter(member_id=member)
        
        status_param = self.request.query_params.get('status', None)
        if status_param:
            queryset = queryset.filter(status=status_param)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        borrow_record = self.get_object()
        
        if borrow_record.status == 'returned':
            return Response({'error': 'Book already returned'}, status=status.HTTP_400_BAD_REQUEST)
        
        borrow_record.return_date = datetime.now()
        borrow_record.status = 'returned'
        borrow_record.save()
        
        book = borrow_record.book
        book.available_copies += 1
        book.save()
        
        if borrow_record.is_overdue:
            fine_amount = Decimal(borrow_record.days_overdue) * Decimal('1.00')
            Fine.objects.create(
                borrow_record=borrow_record,
                amount=fine_amount,
                remarks=f"Overdue by {borrow_record.days_overdue} days"
            )
        
        serializer = BorrowRecordSerializer(borrow_record)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def overdue(self, request):
        records = BorrowRecord.objects.filter(
            status='borrowed',
            due_date__lt=datetime.now()
        ).select_related('book', 'member')
        serializer = BorrowRecordSerializer(records, many=True)
        return Response(serializer.data)

class ReservationViewSet(viewsets.ModelViewSet):
    queryset = Reservation.objects.all().select_related('book', 'member')
    serializer_class = ReservationSerializer
    
    @action(detail=True, methods=['post'])
    def fulfill(self, request, pk=None):
        reservation = self.get_object()
        
        if reservation.status != 'pending':
            return Response({'error': 'Reservation already processed'}, status=status.HTTP_400_BAD_REQUEST)
        
        if reservation.book.available_copies <= 0:
            return Response({'error': 'Book not available'}, status=status.HTTP_400_BAD_REQUEST)
        
        reservation.status = 'fulfilled'
        reservation.fulfilled_date = datetime.now()
        reservation.save()
        
        serializer = ReservationSerializer(reservation)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        reservation = self.get_object()
        reservation.status = 'cancelled'
        reservation.save()
        
        serializer = ReservationSerializer(reservation)
        return Response(serializer.data)

class FineViewSet(viewsets.ModelViewSet):
    queryset = Fine.objects.all().select_related('borrow_record__book', 'borrow_record__member')
    serializer_class = FineSerializer
    
    @action(detail=True, methods=['post'])
    def mark_paid(self, request, pk=None):
        fine = self.get_object()
        fine.status = 'paid'
        fine.paid_date = datetime.now()
        fine.save()
        
        serializer = FineSerializer(fine)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def waive(self, request, pk=None):
        fine = self.get_object()
        fine.status = 'waived'
        fine.remarks = request.data.get('remarks', 'Fine waived')
        fine.save()
        
        serializer = FineSerializer(fine)
        return Response(serializer.data)

class DashboardViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['get'])
    def stats(self, request):
        total_books = Book.objects.count()
        total_members = User.objects.filter(role='member').count()
        books_borrowed = BorrowRecord.objects.filter(status='borrowed').count()
        overdue_books = BorrowRecord.objects.filter(
            status='borrowed',
            due_date__lt=datetime.now()
        ).count()
        
        total_fines = Fine.objects.filter(status='pending').aggregate(
            total=Sum('amount')
        )['total'] or 0
        
        pending_reservations = Reservation.objects.filter(status='pending').count()
        
        stats = {
            'total_books': total_books,
            'total_members': total_members,
            'books_borrowed': books_borrowed,
            'overdue_books': overdue_books,
            'total_fines': total_fines,
            'pending_reservations': pending_reservations,
        }
        
        serializer = DashboardStatsSerializer(stats)
        return Response(serializer.data)
