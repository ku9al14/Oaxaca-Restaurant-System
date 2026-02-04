from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.authtoken.models import Token
from .models import Category, Allergen, MenuItem, Order, User
from .serializers import CategorySerializer, AllergenSerializer, MenuItemSerializer, OrderSerializer, UserSerializer, UserCreateSerializer

# A ViewSet is a single collection of related views, a view being a function that takes a web request and returns a web response.
# More specifically, they handle the 'GET', 'POST', 'PUT' and 'DELETE' functionality.

# ViewSet for the 'Category' model
class CategoryViewSet(viewsets.ModelViewSet):
  queryset = Category.objects.all()
  serializer_class = CategorySerializer

# ViewSet for the 'Allergen' model
class AllergenViewSet(viewsets.ModelViewSet):
  queryset = Allergen.objects.all()
  serializer_class = AllergenSerializer

# ViewSet for the 'MenuItem' model
class MenuItemViewSet(viewsets.ModelViewSet):
  queryset = MenuItem.objects.all()
  serializer_class = MenuItemSerializer

# ViewSet for the 'Order' model
class OrderViewSet(viewsets.ModelViewSet):
  queryset = Order.objects.all()
  serializer_class = OrderSerializer

# ViewSet for the 'User' model
class UserViewSet(viewsets.ModelViewSet):
  queryset = User.objects.all()
  serializer_class = UserSerializer
  filter_backends = [filters.SearchFilter]
  search_fields = ['username', 'email', 'first_name', 'last_name']
  # Choose between viewing or creating model
  def get_serializer_class(self):
    if self.action == 'create':
      return UserCreateSerializer
    return UserSerializer
  # Limit permissions based on role
  def get_permissions(self):
    if self.action == 'create':
      return [AllowAny()]
    elif self.action == 'destroy':
      return [IsAdminUser()]
    return [IsAuthenticated()]
  # Filter roles by own role
  def get_queryset(self):
    queryset = User.objects.all()
    role = self.request.query_params.get('role')
    if role:
      queryset = queryset.filter(role=role)
  # Overwrite create method to add token
  def create(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, created = Token.objects.get_or_create(user=user)
    return Response({'user' : UserSerializer(user).data, 'token' : token.key}, status=status.HTTP_201_CREATED)
  # Overwrite update to limit based on role
  def update(self, request, *args, **kwargs):
    user = self.get_object()
    if user != request.user and not request.user.is_staff:
      return Response({'error' : "You can only update your own profile"}, status=status.HTTP_403_FORBIDDEN)
    return super().update(request, *args, **kwargs)
  # Display own profile
  @action(detail=False, methods=['get'])
  def me(self, request):
    serializer = self.get_serializer(request.user)
    return Response(serializer.data)
  # Change own password
  @action(detail=False, methods=['post'])
  def change_password(self, request):
    user = request.user
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')
    if not old_password or not new_password:
      return Response({'error' : "Both old and new password are required"}, status=status.HTTP_400_BAD_REQUEST)
    if not user.check_password(old_password):
      return Response({'error' : "Old password is not correct"}, status=status.HTTP_400_BAD_REQUEST)
    user.set_password(new_password)
    user.save()
    return Response({'message' : "Password changed"})