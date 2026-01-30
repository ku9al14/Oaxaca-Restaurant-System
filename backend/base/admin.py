from django.contrib import admin
from .models import Category, Allergen, MenuItem, Order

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