from django.urls import path
from . import views

app_name = "LiveStreams"

urlpatterns = [
    path("go_live_route/",views.go_live_route, name='go_live_route'),
    path("go-live/", views.go_live, name="go_live"),
    path("broadcast/<uuid:stream_id>/", views.broadcast, name="broadcast"),
    path("watch/<uuid:stream_id>/", views.watch_stream, name="watch_stream"),
    path("end/<uuid:stream_id>/", views.end_stream, name="end_stream"),
]