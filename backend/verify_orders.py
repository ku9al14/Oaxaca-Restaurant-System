
import os
import django
import sys

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from base.models import Order, MenuItem, Category, OrderItem
from base.serializers import OrderSerializer
from django.contrib.auth import get_user_model

def verify_order_creation():
    print("--- Verifying Order Logic ---")
    
    # 1. Cleanup old test data
    Order.objects.filter(table_number=999).delete()
    MenuItem.objects.filter(name="Test Burger").delete()
    
    # 2. Create Dependencies
    cat, _ = Category.objects.get_or_create(name="Test Category")
    burger = MenuItem.objects.create(
        name="Test Burger",
        description="Tasty",
        price=10.00,
        category=cat,
        calories=500
    )
    
    print(f"Created Menu Item: {burger.name} (£{burger.price})")
    
    # 3. Simulate API Payload
    payload = {
        'table_number': 999,
        'items': [
            {'menu_item_id': burger.id, 'quantity': 2}, # 2 Burgers @ 10.00 = 20.00
        ]
    }
    
    print(f"Payload: {payload}")
    
    # 4. Use Serializer to create Order
    serializer = OrderSerializer(data=payload)
    if serializer.is_valid():
        order = serializer.save()
        print(f"Order Created: ID {order.id}")
        
        # 5. Verify Results
        # Check Total Price
        expected_price = 20.00
        if float(order.total_price) == expected_price:
             print(f"✅ SUCCESS: Total Price is {order.total_price} (Expected {expected_price})")
        else:
             print(f"❌ FAIL: Total Price is {order.total_price} (Expected {expected_price})")
             
        # Check Order Items
        items = OrderItem.objects.filter(order=order)
        if items.count() == 1 and items.first().quantity == 2:
            print(f"✅ SUCCESS: Order has 1 line item with quantity 2")
        else:
            print(f"❌ FAIL: Order items incorrect: {items.count()} items, qty {[i.quantity for i in items]}")
            
    else:
        print(f"❌ Serializer Error: {serializer.errors}")

if __name__ == "__main__":
    verify_order_creation()
