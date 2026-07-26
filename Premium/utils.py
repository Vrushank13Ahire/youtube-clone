from django.utils import timezone
from .models import PremiumSubscription


def has_premium(user):

    if user is None:
        return False

    return PremiumSubscription.objects.filter(
        user=user,
        is_active=True,
        payment_status="Success",
        start_date__lte=timezone.now(),
        end_date__gte=timezone.now()
    ).exists()