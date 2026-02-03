from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, AllergenViewSet, MenuItemViewSet, OrderViewSet, UserViewSet

# Create the router and register our viewsets
router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'allergens', AllergenViewSet)
router.register(r'menu-items', MenuItemViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'users', UserViewSet)

#  api urls are sent here from core/urls.py
urlpatterns = [
    path('', include(router.urls)),
]