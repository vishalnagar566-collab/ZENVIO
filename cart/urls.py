
from django.urls import path
from .views import (
    CartView,
    CartItemAddView,
    CartItemUpdateView,
    CartItemDeleteView,
)

urlpatterns = [
    path('', CartView.as_view(), name='cart-detail'),
    path('add/', CartItemAddView.as_view(), name='cart-add'),
    path('update/<int:pk>/', CartItemUpdateView.as_view(), name='cart-update'),
    path('remove/<int:pk>/', CartItemDeleteView.as_view(), name='cart-remove'),
]
