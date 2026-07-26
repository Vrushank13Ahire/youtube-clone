from os import name
from django.urls import path,include
from Auth import views
import LiveStreams.views

urlpatterns = [
    path('',   views.home, name='home'),
    path('home/',   views.home, name='home'),

    # Auth Paths
    path('sign-in-route/', views.sign_in_route, name='sign_in_route'),
    path('sign-up-route/', views.sign_up_route, name='sign_up_route'),
    path('sign-up/', views.sign_up, name='sign_up'),
    path('sign-in/', views.sign_in, name='sign_in'),
    path('logout/', views.logout, name='logout'),
    path("end/<uuid:stream_id>/", LiveStreams.views.end_stream, name="end_stream"),
]