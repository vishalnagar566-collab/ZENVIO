
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Product, ProductReview
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    ProductReviewSerializer,
)

from orders.models import OrderItem


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)

        category_name = self.request.query_params.get('category')

        if category_name:
            queryset = queryset.filter(
                category__name__iexact=category_name
            )

        return queryset


class ProductReviewListView(generics.ListAPIView):
    serializer_class = ProductReviewSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        product_id = self.kwargs['product_id']

        return ProductReview.objects.filter(
            product_id=product_id
        ).select_related(
            'user',
            'product',
            'order_item'
        )


class ProductReviewCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        product_id = request.data.get('product_id')

        if not product_id:
            return Response(
                {'error': 'Product ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(
            Product,
            id=product_id
        )

        existing_review = ProductReview.objects.filter(
            user=request.user,
            product=product
        ).exists()

        if existing_review:
            return Response(
                {'error': 'You have already reviewed this product.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order_item = OrderItem.objects.filter(
            order__user=request.user,
            order__status='Delivered',
            product=product
        ).select_related(
            'order'
        ).order_by(
            '-order__delivered_at'
        ).first()

        if not order_item:
            return Response(
                {
                    'error': (
                        'You can review this product only '
                        'after purchasing it and receiving it.'
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProductReviewSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                review = ProductReview.objects.create(
                    product=product,
                    user=request.user,
                    order_item=order_item,
                    rating=serializer.validated_data['rating'],
                    comment=serializer.validated_data['comment']
                )

        except IntegrityError:
            return Response(
                {'error': 'You have already reviewed this product.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        response_serializer = ProductReviewSerializer(review)

        return Response(
            {
                'message': 'Review submitted successfully.',
                'review': response_serializer.data
            },
            status=status.HTTP_201_CREATED
        )


class MyProductReviewsView(generics.ListAPIView):
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ProductReview.objects.filter(
            user=self.request.user
        ).select_related(
            'user',
            'product',
            'order_item'
        )
