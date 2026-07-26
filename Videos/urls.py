from django.urls import path,include
from Videos import views

urlpatterns = [
    path("watch_video/<uuid:video_id>/",views.watch_video,name="watch_video"),
    path("toggle_like/<uuid:video_id>/",views.toggle_like,name="toggle_like"),
    path("upload_video_check/",views.upload_video_check,name="upload_video_check"),
    path("upload-video/", views.upload_video, name="upload_video"),
    path("create_channel/", views.create_channel, name="create_channel"),
    path("channel/<uuid:channel_id>/subscribe/",views.toggle_subscription,name="toggle_subscription"),
    path("delete-video/<uuid:video_id>/",views.delete_video,name="delete_video"),
    path("search/", views.search_videos, name="search_videos"),
    path('search_results',views.search_results,name='search_results'),
]