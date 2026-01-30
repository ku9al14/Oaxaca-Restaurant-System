from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # send all traffic starting with 'api/' to the base app
    path('api/', include('base.urls')), 
]