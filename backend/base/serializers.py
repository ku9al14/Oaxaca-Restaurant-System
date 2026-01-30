from rest_framework import serializers
from .models import Category, Allergen, MenuItem, Order

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']

class AllergenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Allergen
        fields = ['id', 'name']

class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'category', 'image', 'calories', 'is_vegetarian', 'is_vegan', 'is_gluten_free', 'allergens']
        # quality of life change, returning nested representations for category and allergens
        depth = 1

class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        # removed 'STATUS_CHOICES' to fix the crash
        fields = ['id', 'table_number', 'status', 'created_at', 'items', 'total_price']