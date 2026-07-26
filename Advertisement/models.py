from django.db import models
import uuid
from Auth.models import YTUsers

# Create your models here.

class Advertise(models.Model):
    Ad_types = [
        ("video", "Video"),
        ("photo", "Photo")
    ]

    ad_id = models.UUIDField(primary_key = True, default=uuid.uuid4, editable=False)
    advertiser = models.ForeignKey(YTUsers, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    ad_type = models.CharField(max_length=20,default="video",choices=Ad_types,)
    description = models.TextField(blank=True)
    ad_video = models.FileField(upload_to='ad_videos/')

    def __str__(self):
        return self.title