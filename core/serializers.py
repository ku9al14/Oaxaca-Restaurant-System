from rest_framework import serializers
from .models import Category, Allergen, MenuItem, Order

class CategorySerializer(serializers.ModelSerializer):
  class Meta:
    model = Category
    fields = ['name']

class AllergenSerializer(serializers.ModelSerializer):
  class Meta:
    model = Allergen
    fields = ['name']

class MenuItemSerializer(serializers.ModelSerializer):
  class Meta:
    model = MenuItem
    fields = ['name', 'description', 'price', 'category', 'image', 'calories', 'is_vegetarian', 'is_vegan', 'is_gluten_free', 'allergens']

class OrderSerializer(serializers.ModelSerializer):
  class Meta:
    model = Order
    fields = ['STATUS_CHOICES','table_number','status','created_at','items','total_price']