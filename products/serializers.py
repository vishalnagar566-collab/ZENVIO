
from django.db.models import Avg, Count
from rest_framework import serializers

from .models import Category, Product, ProductReview


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = '__all__'


class ProductSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = '__all__'

    def get_average_rating(self, obj):
        result = obj.reviews.aggregate(
            average=Avg('rating')
        )
        return round(result['average'], 1) if result['average'] is not None else 0

    def get_review_count(self, obj):
        return obj.reviews.count()


class ProductReviewSerializer(serializers.ModelSerializer):

    customer_name = serializers.SerializerMethodField()
    verified_purchase = serializers.SerializerMethodField()

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product',
            'customer_name',
            'rating',
            'comment',
            'verified_purchase',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'product',
            'customer_name',
            'verified_purchase',
            'created_at',
        ]

    def get_customer_name(self, obj):
        return obj.user.get_full_name() or obj.user.get_username()

    def get_verified_purchase(self, obj):
        return obj.order_item is not None
