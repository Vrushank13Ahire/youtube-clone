
from django.contrib import admin
from .models import Video, Channel,Comment,VideoView,VideoLike,Subscription
# Register your models here.

admin.site.register(Video)
admin.site.register(Channel)
admin.site.register(Comment)
admin.site.register(VideoView)
admin.site.register(VideoLike)
admin.site.register(Subscription)