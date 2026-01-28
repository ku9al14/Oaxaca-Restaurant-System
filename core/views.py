from django.shortcuts import render
from django.http import HttpResponse
from rest_framework import viewsets
from .models import Category, Allergen, MenuItem, Order
from .serializers import CategorySerializer, AllergenSerializer, MenuItemSerializer, OrderSerializer

def home(request):
  return HttpResponse("Home page")

class CategoryViewSet(viewsets.ModelViewSet):
  queryset = Category.objects.all()
  serializer_class = CategorySerializer

class AllergenViewSet(viewsets.ModelViewSet):
  queryset = Allergen.objects.all()
  serializer_class = AllergenSerializer

class MenuItemViewSet(viewsets.ModelViewSet):
  queryset = MenuItem.objects.all()
  serializer_class = MenuItemSerializer

class OrderViewSet(viewsets.ModelViewSet):
  queryset = Order.objects.all()
  serializer_class = OrderSerializer