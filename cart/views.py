
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartItemAddView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)

        product_id = request.data.get('product')
        size = request.data.get('size', 'Free Size')
        quantity = int(request.data.get('quantity', 1))

        if quantity < 1:
            return Response(
                {'error': 'Quantity must be at least 1'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            item = CartItem.objects.get(
                cart=cart,
                product_id=product_id,
                size=size
            )
            item.quantity += quantity
            item.save()
        except CartItem.DoesNotExist:
            item = CartItem.objects.create(
                cart=cart,
                product_id=product_id,
                size=size,
                quantity=quantity
            )
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid product or quantity'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            CartItemSerializer(item).data,
            status=status.HTTP_200_OK
        )


class CartItemUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            item = CartItem.objects.get(
                pk=pk,
                cart__user=request.user
            )
        except CartItem.DoesNotExist:
            return Response(
                {'error': 'Cart item not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        if 'quantity' in request.data:
            try:
                quantity = int(request.data['quantity'])
                if quantity < 1:
                    raise ValueError
                item.quantity = quantity
            except (ValueError, TypeError):
                return Response(
                    {'error': 'Invalid quantity'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if 'is_saved_for_later' in request.data:
            item.is_saved_for_later = bool(
                request.data['is_saved_for_later']
            )

        item.save()
        return Response(CartItemSerializer(item).data)


class CartItemDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            item = CartItem.objects.get(
                pk=pk,
                cart__user=request.user
            )
        except CartItem.DoesNotExist:
            return Response(
                {'error': 'Cart item not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        item.delete()
        return Response({'message': 'Item removed successfully'})

