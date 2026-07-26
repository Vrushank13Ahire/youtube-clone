from django.core.serializers import json
from django.views.decorators.csrf import csrf_exempt
from django.http import request
from django.http import JsonResponse
from django.contrib import messages
from django.utils import timezone
from datetime import timedelta
from django.shortcuts import render, get_object_or_404, redirect
from .models import PremiumType, PremiumSubscription
from Auth.models import YTUsers
from .utils import has_premium
import razorpay
from django.conf import settings
from django.urls import reverse

# Use Later for Payments

client = razorpay.Client(
    auth=(
        settings.RAZORPAY_KEY_ID,
        settings.RAZORPAY_KEY_SECRET
    )
)


# This View renders user to the premium page after the user clicks Try Youtube Premium 
#  on home page
def premium(request):
    premium_types = PremiumType.objects.filter(is_active=True).order_by("price")
    context = {
        "premium_types": premium_types,
    }

    return render(request,"premium_templates/premium.html",context)


# This view redirects the user to the confirm view after selecting the premium type.
def show_plans(request):
    if request.method == "POST":
        premium_type = get_object_or_404(
            PremiumType,
            premium_type_id=request.POST["premium_type_id"]
        )

        request.session["selected_plan"] = str(premium_type.premium_type_id)
        return redirect("Premium:confirm")

    premium_types = PremiumType.objects.filter(is_active=True)

    return render(
        request,
        "premium_templates/premium.html",
        {
            "premium_types": premium_types
        }
    )


# This view renders the confirm.html page.
def confirm(request):
    if "user_id" not in request.session:
        return redirect("sign_in_route")

    plan_id = request.session.get("selected_plan")

    if not plan_id:
        return redirect("Premium:show_plans")

    plan = get_object_or_404(
        PremiumType,
        premium_type_id=plan_id
    )

    user = YTUsers.objects.get(id=request.session["user_id"])

    expiry_date = timezone.now() + timedelta(days=plan.duration_in_days)

    if has_premium(user):
        messages.info(request, "You already have an active Premium subscription.")
        return redirect("Premiums:show_premium")

    return render(
        request,
        "premium_templates/confirm.html",
        {
            "plan": plan,
            "user": user,
            "expiry_date": expiry_date,
        }
    )


# This view creates the Razorpay order for the selected plan
def create_order(request):

    if request.method != "POST":
        return JsonResponse({"success": False})

    plan_id = request.session.get("selected_plan")

    plan = get_object_or_404(
        PremiumType,
        premium_type_id=plan_id
    )

    amount = int(plan.price * 100)

    order = client.order.create({
        "amount": amount,
        "currency": "INR",
        "payment_capture": 1
    })

    request.session["razorpay_order_id"] = order["id"]

    return JsonResponse({
        "success": True,
        "order_id": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "key": settings.RAZORPAY_KEY_ID,
        "plan": plan.name
    })



@csrf_exempt
def verify_payment(request):

    if request.method != "POST":
        return JsonResponse({
            "success": False,
            "message": "Invalid request."
        })

    try:

        data = json.loads(request.body)

        razorpay_order_id = data["razorpay_order_id"]
        razorpay_payment_id = data["razorpay_payment_id"]
        razorpay_signature = data["razorpay_signature"]

        client.utility.verify_payment_signature({
            "razorpay_order_id": razorpay_order_id,
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature
        })

    except Exception:

        return JsonResponse({
            "success": False,
            "message": "Payment verification failed."
        })

    user = get_object_or_404(
        YTUsers,
        id=request.session["user_id"]
    )

    plan = get_object_or_404(
        PremiumType,
        premium_type_id=request.session["selected_plan"]
    )

    start_date = timezone.now()

    end_date = start_date + timedelta(
        days=plan.duration_in_days
    )

    PremiumSubscription.objects.create(
        user=user,
        premium_type=plan,
        amount_paid=plan.price,
        razorpay_payment_id=razorpay_payment_id,
        razorpay_order_id=razorpay_order_id,
        razorpay_signature=razorpay_signature,
        payment_status="Success",
        start_date=start_date,
        end_date=end_date,
        is_active=True
    )

    return JsonResponse({
        "success": True,
        "redirect_url": reverse("Premium:payment_success")
    })


def payment_success(request):
    return render(request, "premium_templates/payment_success.html")

