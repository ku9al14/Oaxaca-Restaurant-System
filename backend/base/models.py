from time import timezone
from django.db import models
from django.contrib.auth.models import AbstractUser

class Table(models.Model):
  STATUS_CHOICES = [
      ('available', 'Available'),
      ('taken', 'Taken'),
  ]
  number = models.IntegerField(default=0)
  status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
  waiter = models.ForeignKey('User', on_delete=models.SET_NULL, null=True, blank=True, related_name='tables', limit_choices_to={'role': 'foh'})
  size = models.IntegerField(default=4)
  needs_assistance = models.BooleanField(default=False)
  current_suggestions = models.CharField(max_length=255, blank=True, default='')

  def __str__(self):
      return f"Table {self.number} ({self.status})"

#category for easy filtering
class Category(models.Model):
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name

#allergens as tags
class Allergen(models.Model):
    name = models.CharField(max_length=100)
    
    def __str__(self):
        return self.name


class Ingredient(models.Model):
    name=models.CharField(max_length=100)
    #allow the customization to change the price(charge for bacon, don't change for removed onion)
    extra_price=models.DecimalField(max_digits=5, decimal_places=2,default=0)
    def __str__(self):
        return self.name


#main menu item
class MenuItem(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    stock_price = models.DecimalField(max_digits=6, decimal_places=2)
    profit_margin = models.IntegerField(help_text="%", default=60)
    retail_price = models.DecimalField(max_digits=6, decimal_places=2, blank=True, null=True)

    #link to category
    category = models.ForeignKey(Category, related_name='items', on_delete=models.CASCADE)

    #images
    image = models.ImageField(upload_to='menu_images/', blank=True, null=True)

    # dietary information
    calories = models.IntegerField(help_text="kCal")
    is_vegetarian = models.BooleanField(default=False)
    is_vegan = models.BooleanField(default=False)
    is_gluten_free = models.BooleanField(default=False)

    # Stock tracking - stock_quantity determines availability
    stock_quantity = models.IntegerField(default=10, help_text="Current stock count")
    low_stock_threshold = models.IntegerField(default=5, help_text="Alert when stock falls below this")
    base_ingredients = models.ManyToManyField(Ingredient, blank=True, related_name='menu_items')

    #link of items to allergens
    allergens = models.ManyToManyField(Allergen, blank=True)

    @property
    def available(self):
        """Item is available if stock > 0"""
        return self.stock_quantity > 0

    @property
    def is_low_stock(self):
        """True if stock is below threshold but not zero"""
        return 0 < self.stock_quantity <= self.low_stock_threshold

    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if self.profit_margin >60:
            self.retail_price = ((self.profit_margin+100)/100)*float(self.stock_price)
        else:
            self.retail_price = 1.60*float(self.stock_price)
        super().save(*args, **kwargs)

# order model
class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('delivered', 'Delivered'),
    ]

    LOCATION_CHOICES = [
        ('takeaway', 'Take-away'),
        ('eatin', 'Eat-in'),
    ]

    confirmed_by_staff = models.BooleanField(default=False)
    has_paid = models.BooleanField(default=False)
    ready_at = models.DateTimeField(blank=True, null=True)
    delivered_at = models.DateTimeField(blank=True, null=True)
    
    table = models.ForeignKey('Table', on_delete=models.CASCADE, null=True, blank=True, related_name='orders')
    user = models.ForeignKey('User', on_delete=models.CASCADE, null=True, blank=True, related_name='orders')
    served_by = models.ForeignKey('User', on_delete=models.SET_NULL, null=True, blank=True, related_name='served_orders')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    location = models.CharField(max_length=20, choices=LOCATION_CHOICES, default='takeaway')
    created_at = models.DateTimeField(auto_now_add=True)
    
    # store of items ordered
    # items = models.ManyToManyField(MenuItem, related_name='orders') # REMOVED: Replaced by OrderItem
    
    # total price
    total_price = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)

    def __str__(self):
        table_num = f"Table {self.table.number}" if self.table else "Takeaway"
        return f"Order {self.id} - {table_num}"
    
    def mark_as_ready(self):
        self.status = 'ready'
        self.ready_at = timezone.now()
        self.save()
    
    def mark_as_delivered(self):
        self.status = 'delivered'
        self.delivered_at = timezone.now()
        self.save()

# item in an order


class OrderItemModification(models.Model):
    MOD_CHOICES=[("add","Add"),("remove","Remove")]

    order_item=models.ForeignKey("OrderItem", related_name="modifications", on_delete=models.CASCADE)
    ingredient=models.ForeignKey(Ingredient, on_delete=models.CASCADE)
    action=models.CharField(max_length=10, choices=MOD_CHOICES)

    def __str__(self):
        return f"{self.action.capitalize()} {self.ingredient.name} on {self.order_item}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='order_items', on_delete=models.CASCADE)
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    customisations = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.quantity} x {self.menu_item.name} in Order {self.order.id}"

# Extending default User model to include new roles
class User(AbstractUser):
  role = models.CharField(max_length=100, choices=[
    ('customer', 'Customer'),
    ('foh', 'Front of House'),
    ('boh', 'Back of House'),
    ('manager', 'Manager'),
    ('admin', 'Admin'),
  ])
  email_verified = models.BooleanField(default=False)
  verification_token = models.CharField(max_length=100, blank=True, null=True)
  password_reset_token = models.CharField(max_length=100, blank=True, null=True)