from django.db import models

# Create your models here.
import uuid
from django.db import models
from Auth.models import YTUsers


class PremiumType(models.Model):
    premium_type_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    name = models.CharField(max_length=100)
    duration_in_days = models.PositiveIntegerField()

    price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["duration_in_days"]

    def __str__(self):
        return f"{self.name} (₹{self.price})"


class PremiumSubscription(models.Model):
    subscription_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        YTUsers,
        on_delete=models.CASCADE,
        related_name="premium_subscriptions"
    )

    premium_type = models.ForeignKey(
        PremiumType,
        on_delete=models.PROTECT
    )

    amount_paid = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    razorpay_payment_id = models.CharField(
        max_length=255,
        blank=True,null=True
    )

    razorpay_order_id = models.CharField(
    max_length=255,
    blank=True,null=True
)

    razorpay_signature = models.CharField(
        max_length=255,
        blank=True,null=True
    )

    payment_status = models.CharField(
        max_length=30,
        choices=[
            ("Pending", "Pending"),
            ("Success", "Success"),
            ("Failed", "Failed"),
            ("Refunded", "Refunded"),
        ],
        default="Pending"
    )

    start_date = models.DateTimeField()

    end_date = models.DateTimeField()

    is_active = models.BooleanField(default=True)

    auto_renew = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


        indexes = [
            models.Index(fields=["user"]),
            models.Index(fields=["is_active"]),
            models.Index(fields=["payment_status"]),
        ]

    def __str__(self):
        return f"{self.user.first_name} - {self.premium_type.name}"