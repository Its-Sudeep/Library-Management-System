from django.contrib import admin
from .models import User, Category, Book, BorrowRecord, Reservation, Fine

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'is_active_member', 'membership_date']
    list_filter = ['role', 'is_active_member']
    search_fields = ['username', 'email', 'first_name', 'last_name']

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'isbn', 'category', 'total_copies', 'available_copies']
    list_filter = ['category']
    search_fields = ['title', 'author', 'isbn']

@admin.register(BorrowRecord)
class BorrowRecordAdmin(admin.ModelAdmin):
    list_display = ['book', 'member', 'borrow_date', 'due_date', 'return_date', 'status']
    list_filter = ['status']
    search_fields = ['book__title', 'member__username']

@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ['book', 'member', 'reservation_date', 'status']
    list_filter = ['status']
    search_fields = ['book__title', 'member__username']

@admin.register(Fine)
class FineAdmin(admin.ModelAdmin):
    list_display = ['borrow_record', 'amount', 'status', 'created_at', 'paid_date']
    list_filter = ['status']
