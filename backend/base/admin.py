from django.contrib import admin
from .models import Category, Allergen, MenuItem, Order, OrderItem, User, Table, Ingredient, OrderItemModification

# 1. Custom User Admin (Kept your existing logic)
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'username', 'email', 'role', 'is_staff', 'is_superuser', 'date_joined', 'is_active', 'email_verified')
    list_filter = ('role', 'is_staff', 'is_superuser')
    search_fields = ('username', 'email')

# 2. Custom Menu Item Admin (New features!)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'stock_price', 'profit_margin', 'retail_price', 'stock_quantity', 'is_available', 'is_low_stock_display')
    list_filter = ('category',)
    search_fields = ('name',)
    list_editable = ('stock_quantity',)  # Edit stock directly from list view

    @admin.display(boolean=True, description='Available')
    def is_available(self, obj):
        return obj.available

    @admin.display(boolean=True, description='Low Stock')
    def is_low_stock_display(self, obj):
        return obj.is_low_stock

# 3. Order Item Inline (The Magic Part)
# This allows you to see the food items INSIDE the Order page
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0 # Removes empty placeholder rows
    readonly_fields = ('menu_item', 'quantity') # Prevent accidental edits to history

# 4. Custom Order Admin
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_table_number', 'user', 'status', 'total_price', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('table__number', 'user__username') # Search by table or username
    inlines = [OrderItemInline] # <--- Adds the list of food items to the order page

    def get_table_number(self, obj):
        return obj.table.number if obj.table else 'Takeaway'
    get_table_number.admin_order_field = 'table__number'

class TableAdmin(admin.ModelAdmin):
    list_display = ('number', 'size', 'status')
    list_filter = ('status',)
    search_fields = ('number',)

class IngredientAdmin(admin.ModelAdmin):
    list_display = ('name', 'extra_price')
    search_fields = ('name',)

class OrderItemModificationInline(admin.TabularInline):
    model = OrderItemModification
    extra = 0

# Registering models
admin.site.register(Category)
admin.site.register(Allergen)
admin.site.register(MenuItem, MenuItemAdmin) # Use the custom admin
admin.site.register(Order, OrderAdmin)       # Use the custom admin
admin.site.register(User, UserAdmin)
admin.site.register(Table, TableAdmin)
admin.site.register(Ingredient, IngredientAdmin)
admin.site.register(OrderItemModification)