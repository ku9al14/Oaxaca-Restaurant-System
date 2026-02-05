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
    # Make ⁨category⁩ writable in the API Without this the browsable API
    # form omitted the field / treated it as read-only causing NOT NULL errors on create
    # if anyone has a better fix please do it
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'category', 'image', 'calories', 'is_vegetarian', 'is_vegan', 'is_gluten_free', 'allergens']
        # quality of life change, returning nested representations for category and allergens
        depth = 1

# Serializer for the 'OrderItem' model
class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_id = serializers.PrimaryKeyRelatedField(
        queryset=MenuItem.objects.all(), source='menu_item', write_only=True
    )
    menu_item = MenuItemSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item_id', 'menu_item', 'quantity']

# Serializer for the 'Order' model
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, source='order_items')

    class Meta:
        model = Order
        fields = ['id', 'table_number', 'status', 'created_at', 'items', 'total_price', 'user']
        read_only_fields = ['total_price', 'status', 'user']

    def create(self, validated_data):
        items_data = validated_data.pop('order_items')
        
        # Calculate total price
        total_price = 0
        for item_data in items_data:
            total_price += item_data['menu_item'].price * item_data['quantity']
        
        # Create order
        order = Order.objects.create(total_price=total_price, **validated_data)
        
        # Create order items
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
            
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