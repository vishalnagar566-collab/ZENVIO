
from django.contrib import admin
from django.utils import timezone

from .models import Order, OrderItem, ReturnExchangeRequest


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'customer_name',
        'phone',
        'total_amount',
        'payment_method',
        'payment_status',
        'status',
        'created_at',
        'delivered_at',
    )

    list_filter = (
        'payment_method',
        'payment_status',
        'status',
    )

    inlines = [OrderItemInline]

    def save_model(self, request, obj, form, change):
        if obj.status == 'Delivered' and not obj.delivered_at:
            obj.delivered_at = timezone.now()

        super().save_model(request, obj, form, change)


@admin.register(ReturnExchangeRequest)
class ReturnExchangeRequestAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'order',
        'request_type',
        'status',
        'created_at',
    )

    list_filter = (
        'request_type',
        'status',
        'created_at',
    )

    list_editable = ('status',)

    readonly_fields = ('created_at',)


admin.site.register(OrderItem)
