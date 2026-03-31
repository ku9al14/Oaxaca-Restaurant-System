from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, AllergenViewSet, IngredientViewSet, MenuItemViewSet, OrderViewSet, UserViewSet, login, forgot_password, reset_password, TableViewSet, manager_dashboard, employee_sales, chatbot_token

# Create the router and register our viewsets
router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'allergens', AllergenViewSet)
router.register(r'ingredients', IngredientViewSet)
router.register(r'menu-items', MenuItemViewSet)
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'users', UserViewSet)
router.register(r'tables', TableViewSet)

#  api urls are sent here from core/urls.py
urlpatterns = [
    path('', include(router.urls)),
    path('login/', login, name='login'),
    path('forgot-password/', forgot_password, name='forgot_password'),
    path('reset-password/', reset_password, name='reset_password'),
    path('manager/dashboard/', manager_dashboard, name='manager-dashboard'),
    path('manager/employees/', employee_sales, name='employee-sales'),
    path('chatbot-token/', chatbot_token, name='chatbot-token'),
]