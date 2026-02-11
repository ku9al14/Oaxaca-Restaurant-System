from rest_framework import permissions

class IsStaffOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow FOH, BOH, Manager, or Admin to edit.
    Customers (and anonymous users) can only view.
    """
    def has_permission(self, request, view):
        # 1. Allow GET, HEAD, OPTIONS requests for everyone
        if request.method in permissions.SAFE_METHODS:
            return True

        # 2. Check if user is logged in
        if not request.user or not request.user.is_authenticated:
            return False

        # 3. Allow write operations only for staff roles
        return request.user.role in ['foh', 'boh', 'manager', 'admin']