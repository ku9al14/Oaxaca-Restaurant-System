from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import Category, Allergen, MenuItem, Order, OrderItem, User, Table, OrderItemModification, Ingredient

# Serializers convert complex data, in this case models, into python datatypes.
# They also provide deserialization to convert parsed datatypes back into complex data.

# Serializer for the 'Table' model
class TableSerializer(serializers.ModelSerializer):
    waiter_name = serializers.ReadOnlyField(source='waiter.username')
    class Meta:
        model = Table
        fields = ['id', 'number', 'status', 'size', 'waiter', 'waiter_name', 'needs_assistance']
        read_only_fields = ['status']

# Serializer for the 'Category' model
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']

# Serializer for the 'Allergen' model
class AllergenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Allergen
        fields = ['id', 'name']

# Serializer for the 'MenuItem' model
class MenuItemSerializer(serializers.ModelSerializer):
    # Make category writable in the API Without this the browsable API
    # form omitted the field / treated it as read-only causing NOT NULL errors on create
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), write_only=True)

    # We add these to handle the read/write conflict safely
    category_details = CategorySerializer(source='category', read_only=True)
    allergen_details = AllergenSerializer(source='allergens', many=True, read_only=True)
    allergens = serializers.PrimaryKeyRelatedField(queryset=Allergen.objects.all(), many=True, write_only=True, required=False)

    # Computed property fields
    available = serializers.SerializerMethodField()
    is_low_stock = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            'id', 'name', 'description', 'stock_price', 'profit_margin', 'retail_price',
            'category', 'category_details',
            'image', 'calories', 'is_vegetarian', 'is_vegan', 'is_gluten_free',
            'allergens', 'allergen_details',
            'available', 'stock_quantity', 'low_stock_threshold', 'is_low_stock'
        ]

    def get_available(self, obj):
        """Return computed available property"""
        return obj.available

    def get_is_low_stock(self, obj):
        """Return computed is_low_stock property"""
        return obj.is_low_stock

    def to_representation(self, instance):
        """
        Role-based field visibility:
        - Customers: see available (boolean) only
        - Staff/Admin: see stock_quantity, low_stock_threshold, is_low_stock
        """
        data = super().to_representation(instance)
        request = self.context.get('request')

        # If no request context or user is not staff, hide stock details
        if not request or not request.user.is_authenticated:
            # Customer view - hide stock details
            data.pop('stock_quantity', None)
            data.pop('low_stock_threshold', None)
            data.pop('is_low_stock', None)
        elif hasattr(request.user, 'role') and request.user.role not in ['admin', 'manager', 'foh', 'boh']:
            # Authenticated customer - hide stock details
            data.pop('stock_quantity', None)
            data.pop('low_stock_threshold', None)
            data.pop('is_low_stock', None)

        return data


class ModificationSerializer(serializers.ModelSerializer):
    # This allows the serializer to turn the ID from your test into an object
    ingredient = serializers.PrimaryKeyRelatedField(queryset=Ingredient.objects.all())

    class Meta:
<<<<<<< HEAD
<<<<<<< HEAD
        model = OrderItemModification
        fields=['ingredient','action']
=======
        model = OrderItemModification  
        fields = ['ingredient', 'action']
>>>>>>> 0bb60fa (feat: implemented full customization logic and dynamic pricing with passing tests)
=======
        model = OrderItemModification  
        fields = ['ingredient', 'action']
>>>>>>> 72bd30290c588ea9b721be9ca2dcd10a66cc6369

# Serializer for the 'OrderItem' model
class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_id = serializers.PrimaryKeyRelatedField(
        queryset=MenuItem.objects.all(), source='menu_item', write_only=True
    )
    menu_item = MenuItemSerializer(read_only=True)
    
    # Added these for easier frontend display
    item_name = serializers.ReadOnlyField(source='menu_item.name')
<<<<<<< HEAD
    item_price = serializers.ReadOnlyField(source='menu_item.retail_price')
    modifications = ModificationSerializer(many=True, required=False)
=======
    item_price = serializers.ReadOnlyField(source='menu_item.price')
    modifications=ModificationSerializer(many=True, required=False)
>>>>>>> 72bd30290c588ea9b721be9ca2dcd10a66cc6369

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item_id', 'menu_item', 'item_name', 'item_price', 'quantity', 'modifications']


# Serializer for the 'Order' model
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, source='order_items')
    username = serializers.ReadOnlyField(source='user.username')

    ready_at= serializers.DateTimeField(read_only=True)
    delivered_at = serializers.DateTimeField(read_only=True)
    confirmed_by_staff = serializers.BooleanField(read_only=True)

    table_details = TableSerializer(source='table', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'table', 'table_details', 'status', 'location', 'created_at', 'ready_at', 'delivered_at', 'confirmed_by_staff', 'has_paid', 'items', 'total_price', 'user', 'username']
        read_only_fields = ['total_price', 'user', 'created_at', 'ready_at', 'delivered_at']

    def get_prep_time(self, obj):
        if obj.ready_at and obj.created_at:
            # Returns total seconds or minutes for the kitchen to finish
            diff = obj.ready_at - obj.created_at
            return int(diff.total_seconds() / 60)
        return None
    
    def validate(self, attrs):
        location = attrs.get('location')
        table = attrs.get('table')
        has_paid = attrs.get('has_paid')

        if location == 'eatin' and not table:
            raise serializers.ValidationError({'table': 'A table must be selected for eat-in orders.'})
        if location == 'eatin' and table.status == 'taken':
            raise serializers.ValidationError({'table': f'Table {table.number} is already taken.'})
        # Takeaway payment is handled at the counter, not required at order time
        return attrs
    
    def create(self, validated_data):
        items_data = validated_data.pop('order_items')
        location = validated_data.get('location')
        table = validated_data.get('table')

        # Update table status for dine-in
        if location == 'eatin' and table:
            table.status = 'taken'
            table.save()

        # Initial Order creation
        order = Order.objects.create(**validated_data)
        total_price = 0

        for item_data in items_data:
            # 1. Pop the mods before they confuse the OrderItem creation
            mods_data = item_data.pop("modifications", [])
            menu_item = item_data['menu_item']
            quantity = item_data['quantity']

            # 2. Stock Check
            if menu_item.stock_quantity < quantity:
                order.delete()  # Rollback
                raise serializers.ValidationError({
                    'items': f'"{menu_item.name}" has insufficient stock.'
                })
            
            # 3. CREATE ORDER ITEM FIRST
            order_item = OrderItem.objects.create(order=order, menu_item=menu_item, quantity=quantity)

<<<<<<< HEAD
            # 4. TRACK DYNAMIC PRICE
            # Start with base price of the item
            current_item_unit_price = menu_item.retail_price

=======
            # 3. CREATE ORDER ITEM FIRST
            order_item = OrderItem.objects.create(
                order=order, 
                menu_item=menu_item, 
                quantity=quantity
            )

            # 4. TRACK DYNAMIC PRICE
            # Start with base price of the item
            current_item_unit_price = menu_item.price

>>>>>>> 72bd30290c588ea9b721be9ca2dcd10a66cc6369
            # 5. PROCESS MODIFICATIONS
            for mod in mods_data:
                OrderItemModification.objects.create(order_item=order_item, **mod)
                # Only add to price if action is 'add'
                if mod['action'] == 'add':
                    current_item_unit_price += mod['ingredient'].extra_price

            # 6. CALCULATE TOTALS
            total_price += current_item_unit_price * quantity

            # 7. UPDATE STOCK
            menu_item.stock_quantity -= quantity
            menu_item.save()

        # 8. FINAL SAVE
        order.total_price = total_price
        order.save()

        return order

class KitchenOrderItemSerializer(serializers.ModelSerializer):
    modifications = ModificationSerializer(many=True, read_only=True)
    item_name = serializers.ReadOnlyField(source='menu_item.name')

    class Meta:
        model = OrderItem
        fields = ['item_name', 'quantity', 'modifications']

class KitchenOrderSerializer(serializers.ModelSerializer):
    items = KitchenOrderItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = ['id', 'table', 'status', 'created_at', 'items']

# Serializer for the 'User' model
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'is_active', 'date_joined', 'email_verified']
        read_only_fields = ['id', 'date_joined', 'email_verified']

# Serializer for creating new User models
class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only = True, required = True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only = True, required = True)
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name', 'role']
        extra_kwargs = {
            'email' : {'required' : True},
            'first_name' : {'required' : True},
            'last_name' : {'required' : True},
            'role' : {'required' : True},
        }
    # Check whether the passwords are the same
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password: Passwords do not match"})
        return attrs
    # Create a new user instance
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user