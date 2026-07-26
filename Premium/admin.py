from django.contrib import admin
from .models import PremiumType, PremiumSubscription
# Register your models here.


@admin.register(PremiumType)
class PremiumTypeAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "price",
        "duration_in_days",
        "is_active",
    )

    list_filter = (
        "is_active",
    )

    search_fields = (
        "name",
    )


@admin.register(PremiumSubscription)
class PremiumSubscriptionAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "premium_type",
        "payment_status",
        "is_active",
        "start_date",
        "end_date",
    )

    list_filter = (
        "payment_status",
        "is_active",
    )

    search_fields = (
        "user__first_name",
        "user__last_name",
        "user__email",
    )