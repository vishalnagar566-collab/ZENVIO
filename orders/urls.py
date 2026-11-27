
from django.urls import path
from .views import (
    OrderCreateView,
    MyOrdersView,
    OrderTrackingView,
    OrderCancelView,
    ReturnExchangeRequestView,
)

urlpatterns = [
    path('create/', OrderCreateView.as_view(), name='order-create'),
    path('my-orders/', MyOrdersView.as_view(), name='my-orders'),
    path('track/<int:pk>/', OrderTrackingView.as_view(), name='order-track'),
    path('cancel/<int:pk>/', OrderCancelView.as_view(), name='order-cancel'),
    path('return-exchange/', ReturnExchangeRequestView.as_view(), name='return-exchange'),
]
