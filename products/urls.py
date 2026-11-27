
from django.urls import path

from .views import (
    CategoryListView,
    ProductListView,
    ProductReviewListView,
    ProductReviewCreateView,
    MyProductReviewsView,
)

urlpatterns = [
    path(
        'categories/',
        CategoryListView.as_view(),
        name='category-list'
    ),

    path(
        'products/',
        ProductListView.as_view(),
        name='product-list'
    ),

    path(
        'products/<int:product_id>/reviews/',
        ProductReviewListView.as_view(),
        name='product-review-list'
    ),

    path(
        'reviews/',
        ProductReviewCreateView.as_view(),
        name='product-review-create'
    ),

    path(
        'reviews/my/',
        MyProductReviewsView.as_view(),
        name='my-product-reviews'
    ),
]
