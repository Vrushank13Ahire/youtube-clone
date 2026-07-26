from django.urls import path,include
from Premium import views

app_name = "Premium"

urlpatterns = [
    path('premium/', views.premium, name='premium'),
    path('confirm',views.confirm,name='confirm'),
    path('show_plans',views.show_plans, name = 'show_plans'),
    path('create_order/',views.create_order, name = 'create_order'),
    path('verify_payment/',views.verify_payment, name = 'verify_payment'),
    path('payment_success',views.payment_success, name = 'payment_success'),
]