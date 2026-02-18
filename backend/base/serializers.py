from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import Category, Allergen, MenuItem, Order, OrderItem, User

# Serializers convert complex data, in this case models, into python datatypes.
# They also provide deserialization to convert parsed datatypes back into complex data.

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

    class Meta:
        model = MenuItem
        fields = [
            'id', 'name', 'description', 'price', 
            'category', 'category_details', 
            'image', 'calories', 'is_vegetarian', 'is_vegan', 'is_gluten_free', 
            'allergens', 'allergen_details', 'available'
        ]
        # depth = 1  <-- Removed this because we are manually handling nested fields now

# Serializer for the 'OrderItem' model
class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_id = serializers.PrimaryKeyRelatedField(
        queryset=MenuItem.objects.all(), source='menu_item', write_only=True
    )
    menu_item = MenuItemSerializer(read_only=True)
    
    # Added these for easier frontend display
    item_name = serializers.ReadOnlyField(source='menu_item.name')
    item_price = serializers.ReadOnlyField(source='menu_item.price')

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item_id', 'menu_item', 'item_name', 'item_price', 'quantity']

# Serializer for the 'Order' model
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, source='order_items')
    username = serializers.ReadOnlyField(source='user.username')

    ready_at= serializers.DateTimeField(read_only=True)
    delivered_at = serializers.DateTimeField(read_only=True)
    confirmed_by_staff = serializers.BooleanField(read_only=True)


    class Meta:
        model = Order
        fields = ['id', 'table_number', 'status', 'created_at', 'ready_at', 'delivered_at', 'confirmed_by_staff', 'items', 'total_price', 'user', 'username']
        read_only_fields = ['total_price', 'status', 'user', 'created_at', 'ready_at', 'delivered_at']
    
    def get_prep_time(self, obj):
        if obj.ready_at and obj.created_at:
            # Returns total seconds or minutes for the kitchen to finish
            diff = obj.ready_at - obj.created_at
            return int(diff.total_seconds() / 60)
        return None

    def create(self, validated_data):
        items_data = validated_data.pop('order_items')
        
        # Create order (user is passed automatically by view)
        order = Order.objects.create(**validated_data)
        
        # Calculate total price
        total_price = 0
        for item_data in items_data:
            menu_item = item_data['menu_item']
            quantity = item_data['quantity']
            
            OrderItem.objects.create(order=order, menu_item=menu_item, quantity=quantity)
            total_price += menu_item.price * quantity
        
        order.total_price = total_price
        order.save()
        
        return order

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