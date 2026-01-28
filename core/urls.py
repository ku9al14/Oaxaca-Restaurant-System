from django.urls import path, include
from rest_framework.routers import DefaultRouter
from core import views
from .views import CategoryViewSet, AllergenViewSet, MenuItemViewSet, OrderViewSet

router = DefaultRouter()
router.register(r'Categories', CategoryViewSet)
router.register(r'Allergens', AllergenViewSet)
router.register(r'MenuItems', MenuItemViewSet)
router.register(r'Orders', OrderViewSet)

urlpatterns = [
  path('testPage/', views.home, name="home"),
  path('api/', include(router.urls)),
]
