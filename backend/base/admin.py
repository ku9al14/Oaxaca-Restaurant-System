from django.contrib import admin
from .models import Category, Allergen, MenuItem, Order, User

# User list
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'username', 'email', 'role', 'is_staff', 'is_superuser', 'date_joined', 'is_active', 'email_verified')
    list_filter = ('role', 'is_staff', 'is_superuser')
    search_fields = ('username',)

# order list 
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'table_number', 'status', 'total_price', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('table_number',)

# registering models
admin.site.register(Category)
admin.site.register(Allergen)
admin.site.register(MenuItem)
admin.site.register(Order, OrderAdmin)
admin.site.register(User, UserAdmin)