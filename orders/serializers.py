
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from products.models import Product
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):

    product_id = serializers.PrimaryKeyRelatedField(
        source='product',
        queryset=Product.objects.all(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = OrderItem
        fields = [
            'product_id',
            'product_name',
            'size',
            'quantity',
            'price',
        ]


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True)

    has_return_exchange_request = serializers.SerializerMethodField()

    return_exchange_request = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = [
            'user',
            'has_return_exchange_request',
            'return_exchange_request',
        ]

    def get_has_return_exchange_request(self, obj):
        return obj.return_exchange_requests.exists()

    def get_return_exchange_request(self, obj):

        return_request = obj.return_exchange_requests.order_by(
            '-created_at'
        ).first()

        if not return_request:
            return None

        return {
            'id': return_request.id,
            'request_type': return_request.request_type,
            'status': return_request.status,
            'created_at': return_request.created_at,
        }

    def validate_phone(self, value):
        if not value.isdigit() or len(value) != 10:
            raise serializers.ValidationError(
                'Phone number must be exactly 10 digits.'
            )
        return value

    def validate_pincode(self, value):
        if not value.isdigit() or len(value) != 6:
            raise serializers.ValidationError(
                'Pincode must be exactly 6 digits.'
            )
        return value

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                'Order must contain at least one item.'
            )

        for item in items:
            if item['quantity'] < 1:
                raise serializers.ValidationError(
                    'Quantity must be at least 1.'
                )

            if item['price'] <= Decimal('0'):
                raise serializers.ValidationError(
                    'Price must be greater than zero.'
                )

        return items

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop('items')

        total = sum(
            item['price'] * item['quantity']
            for item in items_data
        )

        validated_data['total_amount'] = total

        request = self.context.get('request')

        if request and request.user.is_authenticated:
            validated_data['user'] = request.user

        order = Order.objects.create(**validated_data)

        for item in items_data:
            OrderItem.objects.create(
                order=order,
                **item
            )

        return order
