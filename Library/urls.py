from os import name
from django.urls import path
from Library import views

urlpatterns = [
    path('liked_videos/',views.liked_videos,name='liked_videos'),
    path("liked-videos/play/", views.play_all_liked, name="play_all_liked"),

]
    