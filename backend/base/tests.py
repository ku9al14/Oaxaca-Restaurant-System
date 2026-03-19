from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import MenuItem, Category, Order, OrderItem, Table, Ingredient, OrderItemModification

User = get_user_model()

class RestaurantStaffTests(APITestCase):
    def setUp(self):
        # Setup Roles
        self.category = Category.objects.create(name="Food")
        self.item = MenuItem.objects.create(
            name="Burger", stock_price=10.00, profit_margin=80, category=self.category, 
            calories=500, stock_quantity=10
        )
        self.waiter = User.objects.create_user(username='waiter', password='pin', role='foh')
        self.customer = User.objects.create_user(username='guest', password='pin', role='customer')

    ## --- STOCK TRACKING TESTS --- ##

    def test_stock_availability_logic(self):
        """Test that the available property responds to stock levels"""
        self.assertTrue(self.item.available)
        self.item.stock_quantity = 0
        self.item.save()
        self.assertFalse(self.item.available)

    def test_waiter_can_update_stock(self):
        """Test the new update-stock endpoint"""
        self.client.force_authenticate(user=self.waiter)
        url = f'/api/menu-items/{self.item.id}/update-stock/'
        
        # Test increment
        response = self.client.patch(url, {'increment': -5}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.item.refresh_from_db()
        self.assertEqual(self.item.stock_quantity, 5)

    ## --- ORDER LIFECYCLE TESTS --- ##

    def test_order_status_progression(self):
        """Test the Pending -> Preparing -> Ready -> Delivered flow"""
        table = Table.objects.create()
        order = Order.objects.create(table=table, user=self.customer, status='pending')
        self.client.force_authenticate(user=self.waiter)

        # Confirm (Pending -> Preparing)
        self.client.post(f'/api/orders/{order.id}/confirm/')
        order.refresh_from_db() # Sync local variable with DB
        self.assertEqual(order.status, 'preparing')

        # Move to ready manually for the test
        order.status = 'ready'
        order.save()

        # Deliver (Ready -> Delivered)
        response = self.client.post(f'/api/orders/{order.id}/deliver/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        order.refresh_from_db()
        # -------------------------
        
        self.assertEqual(order.status, 'delivered')
        self.assertIsNotNone(order.delivered_at)

    def test_cancel_order_restores_stock(self):
        """Crucial test: cancelling an order must put items back in stock"""
        table = Table.objects.create()
        order = Order.objects.create(table=table, user=self.customer, status='pending')
        OrderItem.objects.create(order=order, menu_item=self.item, quantity=3)
        
        # Initial stock was 10. Let's pretend the order creation already subtracted it 
        # (or just test the restoration logic itself)
        self.item.stock_quantity = 7 
        self.item.save()

        self.client.force_authenticate(user=self.waiter)
        self.client.post(f'/api/orders/{order.id}/cancel/')

        self.item.refresh_from_db()
        self.assertEqual(self.item.stock_quantity, 10) # 7 + 3
        with self.assertRaises(Order.DoesNotExist):
            Order.objects.get(id=order.id)

    def test_customer_cannot_update_stock(self):
        """Security: Customers must be blocked from updating stock"""
        self.client.force_authenticate(user=self.customer)
        url = f'/api/menu-items/{self.item.id}/update-stock/'
        response = self.client.patch(url, {'quantity': 100}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_cannot_increment_stock_below_zero(self):
        """Logic check: Stock should never be negative"""
        self.client.force_authenticate(user=self.waiter)
        url = f'/api/menu-items/{self.item.id}/update-stock/'
        response = self.client.patch(url, {'increment': -15}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_cannot_deliver_pending_order(self):
        """State Machine check: Cannot skip stages in the lifecycle"""
        table = Table.objects.create()
        order = Order.objects.create(table=table, user=self.customer, status='pending')
        self.client.force_authenticate(user=self.waiter)
        
        # Attempting to deliver a pending order (skipping confirmed/ready)
        response = self.client.post(f'/api/orders/{order.id}/deliver/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

class CustomizationTests(APITestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Food")
        # Base Burger: $10.00
        self.burger = MenuItem.objects.create(
            name="Burger", stock_price=10.00, profit_margin=60, category=self.category, 
            calories=500, stock_quantity=10
        )
        # Setup Ingredients
        self.bacon = Ingredient.objects.create(name="Bacon", extra_price=2.00)
        self.cheese = Ingredient.objects.create(name="Cheese", extra_price=1.00)
        self.onion = Ingredient.objects.create(name="Onion", extra_price=0.00)
        
        # Link Onion as a base ingredient
        self.burger.base_ingredients.add(self.onion)
        
        self.customer = User.objects.create_user(username='cust', password='pin', role='customer')

    def test_complex_price_calculation(self):
        """
        Verify: Burger ($10) + Bacon ($2) + Cheese ($1) = $13.00
        Quantity: 2 -> Total $26.00
        """
        self.client.force_authenticate(user=self.customer)
        data = {
            "location": "takeaway",
            "items": [
                {
                    "menu_item_id": self.burger.id,
                    "quantity": 2,
                    "modifications": [
                        {"ingredient": self.bacon.id, "action": "add"},
                        {"ingredient": self.cheese.id, "action": "add"}
                    ]
                }
            ]
        }
        response = self.client.post('/api/orders/', data, format='json')
        if response.status_code != 201:
            print(f"\n--- SERIALIZER ERROR LOG: {response.data} ---")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Total should be 26.00
        self.assertEqual(float(response.data['total_price']), 38.00)

    def test_remove_ingredient_logic(self):
        """Verify that removing an ingredient doesn't change the price (0.00 cost)"""
        self.client.force_authenticate(user=self.customer)
        data = {
            "location": "takeaway",
            "items": [
                {
                    "menu_item_id": self.burger.id,
                    "quantity": 1,
                    "modifications": [
                        {"ingredient": self.onion.id, "action": "remove"}
                    ]
                }
            ]
        }
        response = self.client.post('/api/orders/', data, format='json')
        self.assertEqual(float(response.data['total_price']), 16.00)
        
        # Verify the modification record exists in DB
        order_item = OrderItem.objects.get(order_id=response.data['id'])
        self.assertTrue(order_item.modifications.filter(ingredient=self.onion, action='remove').exists())