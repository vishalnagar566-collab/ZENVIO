
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order, ReturnExchangeRequest
from .serializers import OrderSerializer


class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [AllowAny]


class MyOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).order_by('-created_at')


class OrderTrackingView(generics.RetrieveAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [AllowAny]


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                pk=pk,
                user=request.user
            )

            if order.status not in ['Pending', 'Confirmed']:
                return Response(
                    {
                        "error": "This order cannot be cancelled"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            deadline = order.created_at + timedelta(hours=24)

            if timezone.now() >= deadline:
                return Response(
                    {
                        "error": "Cancellation period of 24 hours has expired"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            order.status = 'Cancelled'
            order.save(update_fields=['status'])

        return Response({
            "message": "Order cancelled successfully",
            "status": order.status
        })


class ReturnExchangeRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        order_id = request.data.get('order_id')
        request_type = request.data.get('request_type')

        if request_type not in ['Return', 'Exchange']:
            return Response(
                {
                    "error": "Choose Return or Exchange"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                id=order_id,
                user=request.user
            )

            if order.status != 'Delivered':
                return Response(
                    {
                        "error": "Only delivered orders can be returned or exchanged"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not order.delivered_at:
                return Response(
                    {
                        "error": "Delivery date is not available for this order"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            deadline = order.delivered_at + timedelta(days=7)

            if timezone.now() >= deadline:
                return Response(
                    {
                        "error": "Return and Exchange are allowed only within 7 days of delivery"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            existing_request = ReturnExchangeRequest.objects.filter(
                order=order
            ).exists()

            if existing_request:
                return Response(
                    {
                        "error": "A Return or Exchange request already exists for this order"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            return_request = ReturnExchangeRequest.objects.create(
                order=order,
                request_type=request_type
            )

        return Response(
            {
                "message": f"{request_type} request submitted successfully",
                "request_id": return_request.id,
                "request_type": return_request.request_type,
                "status": return_request.status
            },
            status=status.HTTP_201_CREATED
        )
