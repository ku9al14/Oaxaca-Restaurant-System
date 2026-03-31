import uuid
import jwt
import datetime
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.authtoken.models import Token
from django.core.mail import send_mail
from django.conf import settings
from .models import Category, Allergen, MenuItem, Order, OrderItem, User, Table, Ingredient
from .serializers import CategorySerializer, AllergenSerializer, MenuItemSerializer, OrderSerializer, UserSerializer, UserCreateSerializer, TableSerializer, IngredientSerializer
from .permissions import IsStaffOrReadOnly
from django.utils import timezone

# Login endpoint
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(username=username).first()
    if user and user.check_password(password):
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data
        })

    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


# Forgot password endpoint - sends reset email
@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
    email = request.data.get('email')

    if not email:
        return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email=email).first()

    if user:
        # Generate password reset token
        user.password_reset_token = str(uuid.uuid4())
        user.save()

        # Send password reset email (appears in terminal)
        reset_url = f"http://localhost:3000/auth/reset-password?token={user.password_reset_token}"
        send_mail(
            subject='Reset your password - Oaxaca',
            message=f'Hi {user.first_name},\n\nYou requested to reset your password. Click the link below to set a new password:\n\n{reset_url}\n\nIf you did not request this, please ignore this email.\n\nThank you,\nOaxaca Team',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

    # Always return success to prevent email enumeration
    return Response({'message': 'If an account with that email exists, a password reset link has been sent.'})


# Reset password endpoint - actually resets the password
@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    token = request.data.get('token')
    new_password = request.data.get('new_password')

    if not token or not new_password:
        return Response({'error': 'Token and new password are required'}, status=status.HTTP_400_BAD_REQUEST)

    if len(new_password) < 8:
        return Response({'error': 'Password must be at least 8 characters'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(password_reset_token=token).first()

    if not user:
        return Response({'error': 'Invalid or expired reset token'}, status=status.HTTP_400_BAD_REQUEST)

    # Set the new password
    user.set_password(new_password)
    user.password_reset_token = None  # Clear the token
    user.save()

    return Response({'message': 'Password reset successfully. You can now log in with your new password.'})

#Manager Dashboard Endpoint
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def manager_dashboard(request):
    if request.user.role not in ['manager', 'admin']:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)

    tables = []
    for table in Table.objects.select_related('waiter').prefetch_related('orders'):
        active_orders = table.orders.exclude(status='delivered')
        tables.append({
            'id': table.id,
            'number': table.number,
            'status': table.status,
            'needs_assistance': table.needs_assistance,
            'waiter': table.waiter.username if table.waiter else None,
            'active_order_count': active_orders.count(),
            'active_order_statuses': list(active_orders.values_list('status', flat=True)),
        })

    order_status_counts = {
        'pending': Order.objects.filter(status='pending').count(),
        'preparing': Order.objects.filter(status='preparing').count(),
        'ready': Order.objects.filter(status='ready').count(),
        'delivered': Order.objects.filter(status='delivered').count(),
    }

    service_requests = Table.objects.filter(needs_assistance=True).count()

    stock = []
    for item in MenuItem.objects.select_related('category'):
        stock.append({
            'id': item.id,
            'name': item.name,
            'category': item.category.name,
            'stock_quantity': item.stock_quantity,
            'low_stock_threshold': item.low_stock_threshold,
            'available': item.available,
            'is_low_stock': item.is_low_stock,
            'retail_price': str(item.retail_price) if item.retail_price is not None else None,
        })

    low_stock_items = [
        item for item in stock if item['is_low_stock']
    ]
    out_of_stock_items = [
        item for item in stock if not item['available']
    ]

    return Response({
        'tables': tables,
        'order_status_counts': order_status_counts,
        'outstanding_service_requests': service_requests,
        'stock': stock,
        'low_stock_items': low_stock_items,
        'out_of_stock_items': out_of_stock_items,
    })

# A ViewSet is a single collection of related views, a view being a function that takes a web request and returns a web response.
# More specifically, they handle the 'GET', 'POST', 'PUT' and 'DELETE' functionality.

# ViewSet for the 'Category' model
class CategoryViewSet(viewsets.ModelViewSet):
  queryset = Category.objects.all()
  serializer_class = CategorySerializer

  def get_permissions(self):
    # Allow anyone to view categories, but require auth for modifications
    if self.action in ['list', 'retrieve']:
      return [AllowAny()]
    return [IsStaffOrReadOnly()]

# ViewSet for the 'Allergen' model
class AllergenViewSet(viewsets.ModelViewSet):
  queryset = Allergen.objects.all()
  serializer_class = AllergenSerializer

  def get_permissions(self):
    # Allow anyone to view allergens, but require auth for modifications
    if self.action in ['list', 'retrieve']:
      return [AllowAny()]
    return [IsStaffOrReadOnly()]

# ViewSet for the 'Ingredient' model
class IngredientViewSet(viewsets.ReadOnlyModelViewSet):
  queryset = Ingredient.objects.all()
  serializer_class = IngredientSerializer
  permission_classes = [AllowAny]

# ViewSet for the 'MenuItem' model
class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'category__name']

    def get_permissions(self):
        # 1. GET requests (viewing menu) -> Allow Any
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        # 2. POST/PUT/PATCH/DELETE (editing menu) -> Staff Only
        return [IsStaffOrReadOnly()]
    
    @action(detail=True, methods=['patch'], url_path='update-stock-price')
    def update_stock_price(self, request, pk=None):
      if request.user.role not in ['admin', 'manager']:
         return Response(status=status.HTTP_403_FORBIDDEN)
      menu_item = self.get_object()
      if 'stock_price' in request.data:
        new_stock_price = request.data['stock_price']
        if new_stock_price>0:
          menu_item.stock_price = new_stock_price
        else:
           return Response({'detail': 'Stock price must be >0.'}, status=status.HTTP_400_BAD_REQUEST)
      else:
         return Response({'detail':'Must provide "stock_price" to update.'}, status=status.HTTP_400_BAD_REQUEST)
      menu_item.save()
      return Response(self.get_serializer(menu_item).data)
    
    @action(detail=True, methods=['patch'], url_path='update-profit-margin')
    def update_profit_margin(self, request, pk=None):
      if request.user.role not in ['admin', 'manager']:
        return Response(status=status.HTTP_403_FORBIDDEN)
      menu_item = self.get_object()
      if 'profit_margin' in request.data:
        new_profit_margin = request.data['profit_margin']
        if new_profit_margin >=60:
          menu_item.profit_margin = new_profit_margin
        else:
          return Response({'detail':'Profit margin must be bigger than or equal to 60%'}, status=status.HTTP_400_BAD_REQUEST)
      else:
        return Response({'detail':'Must provide "profit_margin" to update.'}, status=status.HTTP_400_BAD_REQUEST)
      menu_item.save()
      return Response(self.get_serializer(menu_item).data)

    @action(detail=True, methods=['patch'], url_path='update-stock')
    def update_stock(self, request, pk=None):
        """
        Update stock quantity for a menu item.
        Accepts either { "quantity": 10 } to set absolute value
        or { "increment": -2 } to adjust by relative amount
        """
        if request.user.role not in ['admin', 'manager', 'foh', 'boh']:
            return Response(status=status.HTTP_403_FORBIDDEN)

        menu_item = self.get_object()

        # Absolute quantity update
        if 'quantity' in request.data:
            new_quantity = request.data['quantity']
            if not isinstance(new_quantity, int) or new_quantity < 0:
                return Response({'detail': 'Quantity must be a non-negative integer.'}, status=status.HTTP_400_BAD_REQUEST)
            menu_item.stock_quantity = new_quantity

        # Relative increment/decrement
        elif 'increment' in request.data:
            increment = request.data['increment']
            if not isinstance(increment, int):
                return Response({'detail': 'Increment must be an integer.'}, status=status.HTTP_400_BAD_REQUEST)
            new_quantity = menu_item.stock_quantity + increment
            if new_quantity < 0:
                return Response({'detail': 'Cannot reduce stock below zero.'}, status=status.HTTP_400_BAD_REQUEST)
            menu_item.stock_quantity = new_quantity

        else:
            return Response({'detail': 'Must provide either "quantity" or "increment".'}, status=status.HTTP_400_BAD_REQUEST)

        menu_item.save()
        return Response(self.get_serializer(menu_item).data)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Staff roles from your model: foh (waiter), boh (kitchen)
        if user.role in ['manager', 'admin', 'foh', 'boh']:
            return Order.objects.all().order_by('-created_at')
        return Order.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status='pending')

    # UPDATED: Waiters (foh) can now confirm orders per user story
    @action(detail=True, methods=['post'], url_path='confirm')
    def confirm_order(self, request, pk=None):
        if request.user.role not in ['admin', 'manager', 'boh', 'foh']:
            return Response(status=status.HTTP_403_FORBIDDEN)
            
        order = self.get_object()
        if order.status != 'pending':
            return Response({'detail': 'Only pending orders can be confirmed.'}, status=status.HTTP_400_BAD_REQUEST)
        
        order.status = 'preparing'
        order.confirmed_by_staff = True
        # Track which waiter served this order (for employee sales reporting)
        if order.table and order.table.waiter:
            order.served_by = order.table.waiter
        order.save()
        return Response(self.get_serializer(order).data)

    # UPDATED: Captures the time when kitchen finishes
    @action(detail=True, methods=['post'], url_path='bump')
    def bump_order(self, request, pk=None):
        if request.user.role not in ['admin', 'manager', 'boh']:
            return Response(status=status.HTTP_403_FORBIDDEN)
            
        order = self.get_object()
        if order.status != 'preparing':
            return Response({'detail': 'Only orders being prepared can be bumped.'}, status=status.HTTP_400_BAD_REQUEST)
        
        order.status = 'ready'
        order.ready_at = timezone.now() # From your new model field
        order.save()
        return Response(self.get_serializer(order).data)

    # NEW: Action for Waiters to mark an order as served
    @action(detail=True, methods=['post'], url_path='deliver')
    def deliver_order(self, request, pk=None):
        if request.user.role not in ['admin', 'manager', 'foh']:
            return Response(status=status.HTTP_403_FORBIDDEN)

        order = self.get_object()
        if order.status != 'ready':
            return Response({'detail': 'Only ready orders can be delivered.'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = 'delivered'
        order.delivered_at = timezone.now()
        order.save()

        # Table is NOT freed on delivery - it will be freed after payment (pay_order action)

        return Response(self.get_serializer(order).data)

    # NEW: Pay for an order and free the table
    @action(detail=True, methods=['post'], url_path='pay')
    def pay_order(self, request, pk=None):
        order = self.get_object()

        # Permission: the order's own customer OR staff (foh/manager/admin)
        if order.user != request.user and request.user.role not in ['admin', 'manager', 'foh']:
            return Response(status=status.HTTP_403_FORBIDDEN)

        if order.has_paid:
            return Response({'detail': 'This order has already been paid.'}, status=status.HTTP_400_BAD_REQUEST)

        if order.status not in ['delivered', 'ready']:
            return Response({'detail': 'Order must be ready or delivered before payment.'}, status=status.HTTP_400_BAD_REQUEST)

        order.has_paid = True
        order.save()

        # Free the table if no other unpaid orders remain at this table
        if order.table:
            table = order.table
            other_unpaid = Order.objects.filter(
                table=table, has_paid=False
            ).exclude(id=order.id).exclude(status__in=['pending']).exists()

            if not other_unpaid:
                table.status = 'available'
                table.needs_assistance = False
                table.save()

        return Response(self.get_serializer(order).data)

    # NEW: Cancel order and restore stock
    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel_order(self, request, pk=None):
        """
        Cancel an order and restore stock quantities.
        Only pending or preparing orders can be cancelled.
        """
        order = self.get_object()

        # Permission check: customers can cancel own orders, staff can cancel any
        if order.user != request.user and request.user.role not in ['admin', 'manager', 'foh', 'boh']:
            return Response(status=status.HTTP_403_FORBIDDEN)

        # Can only cancel pending or preparing orders
        if order.status not in ['pending', 'preparing']:
            return Response(
                {'detail': 'Only pending or preparing orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Restore stock for all items in the order
        for order_item in order.order_items.all():
            menu_item = order_item.menu_item
            menu_item.stock_quantity += order_item.quantity
            menu_item.save()

        # Free the table if one was assigned
        if order.table:
            table = order.table
            table.status = 'available'
            table.save()

        # Delete the order
        order.delete()

        return Response({'message': 'Order cancelled and stock restored successfully.'}, status=status.HTTP_200_OK)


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
    elif self.action == 'verify_email':
      return [AllowAny()]
    return [IsAuthenticated()]
  
  # Filter roles by own role
  def get_queryset(self):
    queryset = User.objects.all()
    role = self.request.query_params.get('role')
    if role:
      queryset = queryset.filter(role=role)
    return queryset
  
  # Overwrite create method to add token and send verification email
  def create(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()

    # Set permissions based on role
    if (user.role=='boh' or user.role=='foh' or user.role=='manager' or user.role=='admin'):
       user.is_staff = True
    if (user.role=='admin'):
       user.is_superuser = True

    # Generate verification token
    user.verification_token = str(uuid.uuid4())
    user.save()

    # Send verification email (appears in terminal)
    verification_url = f"http://localhost:3000/auth/verify-email?token={user.verification_token}"
    send_mail(
        subject='Verify your email - Oaxaca',
        message=f'Hi {user.first_name},\n\nPlease verify your email by clicking: {verification_url}\n\nThank you for joining Oaxaca!',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )

    token, created = Token.objects.get_or_create(user=user)
    return Response({
        'user': UserSerializer(user).data,
        'token': token.key,
        'message': 'Verification email sent'
    }, status=status.HTTP_201_CREATED)
  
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
  
  # Verify email
  @action(detail=False, methods=['post'])
  def verify_email(self, request):
    token = request.data.get('token')
    user = User.objects.filter(verification_token=token).first()

    if not user:
      return Response({'error': 'Invalid verification token'}, status=status.HTTP_400_BAD_REQUEST)

    user.email_verified = True
    user.verification_token = None
    user.save()

    return Response({'message': 'Email verified successfully'})
  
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

class TableViewSet(viewsets.ModelViewSet):
   queryset = Table.objects.all()
   serializer_class = TableSerializer

   def get_permissions(self):
      if self.action in ['list', 'retrieve', 'request_assistance', 'clear_assistance', 'unpaid_tables']:
         return [IsAuthenticated()]
      if self.action in ['public_suggestions', 'public_clear_suggestion', 'get_public_table_id', 'accept_suggestion']:
         return [AllowAny()]
      return [IsStaffOrReadOnly()]
   
   @action(detail=True, methods=['post'], url_path='assign-waiter')
   def assign_waiter(self, request, pk = None):
      if request.user.role not in ['admin', 'manager', 'foh']:
         return Response(status=status.HTTP_403_FORBIDDEN)
      table = self.get_object()
      waiter_id = request.data.get('waiter_id')
      if waiter_id is None:
         table.waiter = None
         table.save()
         return Response(self.get_serializer(table).data)
      try:
         waiter = User.objects.get(id=waiter_id, role='foh', is_active=True)
      except User.DoesNotExist:
         return Response({'detail': 'Invalid FoH ID.'}, status=status.HTTP_400_BAD_REQUEST)
      table.waiter=waiter
      table.save()
      return Response(self.get_serializer(table).data)

   @action(detail=True, methods=['post'], url_path='request-assistance', permission_classes=[IsAuthenticated])
   def request_assistance(self, request, pk=None):
     table = self.get_object()
     table.needs_assistance = True
     table.save()
     return Response(self.get_serializer(table).data)

   @action(detail=True, methods=['post'], url_path='clear-assistance', permission_classes=[IsAuthenticated])
   def clear_assistance(self, request, pk=None):
       if request.user.role not in ['admin', 'manager', 'foh']:
           return Response(status=status.HTTP_403_FORBIDDEN)
       table = self.get_object()
       table.needs_assistance = False
       table.save()
       return Response(self.get_serializer(table).data)

   @action(detail=True, methods=['post'], url_path='push-suggestion', permission_classes=[IsAuthenticated])
   def push_suggestion(self, request, pk=None):
       if request.user.role not in ['admin', 'manager', 'foh']:
           return Response(status=status.HTTP_403_FORBIDDEN)
       table = self.get_object()
       suggestions = request.data.get('suggestions', '')
       table.current_suggestions = suggestions
       table.save()
       return Response(self.get_serializer(table).data)

   @action(detail=True, methods=['get'], url_path='public-suggestions', permission_classes=[AllowAny], authentication_classes=[])
   def public_suggestions(self, request, pk=None):
       table = self.get_object()
       return Response({'id': table.id, 'current_suggestions': table.current_suggestions})

   @action(detail=True, methods=['get'], url_path='public-clear-suggestion', permission_classes=[AllowAny], authentication_classes=[])
   def public_clear_suggestion(self, request, pk=None):
       table = self.get_object()
       table.current_suggestions = ''
       table.save()
       return Response({'status': 'cleared'})

   @action(detail=False, methods=['get'], url_path='public-table-id/(?P<number>[^/.]+)', permission_classes=[AllowAny], authentication_classes=[])
   def get_public_table_id(self, request, number=None):
       try:
           table = Table.objects.get(number=number)
           return Response({'id': table.id})
       except Table.DoesNotExist:
           return Response({'error': 'Table not found'}, status=status.HTTP_404_NOT_FOUND)

   @action(detail=True, methods=['post'], url_path='accept-suggestion', permission_classes=[AllowAny], authentication_classes=[])
   def accept_suggestion(self, request, pk=None):
       table = self.get_object()
       item_ids = request.data.get('item_ids', [])

       if not item_ids:
           return Response({'error': 'No items provided'}, status=status.HTTP_400_BAD_REQUEST)

       active_order = Order.objects.filter(table=table, has_paid=False).first()
       if not active_order:
           return Response({'error': 'No active order found for this table'}, status=status.HTTP_400_BAD_REQUEST)

       added_price = 0
       for item_id in item_ids:
           try:
               menu_item = MenuItem.objects.get(id=item_id)
           except MenuItem.DoesNotExist:
               continue
           if menu_item.stock_quantity > 0:
               OrderItem.objects.create(order=active_order, menu_item=menu_item, quantity=1)
               added_price += menu_item.retail_price
               menu_item.stock_quantity -= 1
               menu_item.save()

       active_order.total_price += added_price
       active_order.save()
       table.current_suggestions = ''
       table.save()

       return Response({'message': 'Items added to your order'})

   @action(detail=False, methods=['get'], url_path='unpaid')
   def unpaid_tables(self, request):
       """Returns tables that have unpaid eat-in orders (W3: prevent dine-and-dash)."""
       if request.user.role not in ['admin', 'manager', 'foh']:
           return Response(status=status.HTTP_403_FORBIDDEN)

       tables_with_unpaid = []
       tables = Table.objects.filter(status='taken')
       for table in tables:
           unpaid_orders = Order.objects.filter(table=table, has_paid=False, location='eatin').exclude(status='pending')
           if unpaid_orders.exists():
               total_owed = sum(o.total_price for o in unpaid_orders)
               oldest_order = unpaid_orders.order_by('created_at').first()
               tables_with_unpaid.append({
                   'id': table.id,
                   'number': table.number,
                   'waiter_name': table.waiter.username if table.waiter else None,
                   'unpaid_order_count': unpaid_orders.count(),
                   'total_owed': float(total_owed),
                   'oldest_order_time': oldest_order.created_at.isoformat() if oldest_order else None,
               })

       return Response(tables_with_unpaid)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def employee_sales(request):
    """M4: Returns employee data with sales metrics for managers."""
    if request.user.role not in ['admin', 'manager']:
        return Response(status=status.HTTP_403_FORBIDDEN)

    from django.db.models import Count, Sum, Avg

    # Get all staff users
    staff_users = User.objects.filter(role__in=['foh', 'boh', 'manager'])

    employees = []
    for user in staff_users:
        # Orders served (tracked via served_by field)
        served_orders = Order.objects.filter(served_by=user, has_paid=True)
        order_count = served_orders.count()
        total_sales = sum(o.total_price for o in served_orders) if order_count > 0 else 0
        avg_order_value = float(total_sales) / order_count if order_count > 0 else 0

        # Tables currently assigned
        assigned_tables = Table.objects.filter(waiter=user).count() if user.role == 'foh' else 0

        employees.append({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'is_active': user.is_active,
            'date_joined': user.date_joined.isoformat(),
            'orders_served': order_count,
            'total_sales': float(total_sales),
            'avg_order_value': round(avg_order_value, 2),
            'assigned_tables': assigned_tables,
        })

    return Response(employees)


# Chatbase identity token endpoint
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chatbot_token(request):
    user = request.user
    payload = {
        'user_id': str(user.id),
        'email': user.email,
        'name': f'{user.first_name} {user.last_name}'.strip(),
        'exp': datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=1),
    }
    token = jwt.encode(payload, settings.CHATBASE_IDENTITY_SECRET, algorithm='HS256')
    return Response({'token': token})