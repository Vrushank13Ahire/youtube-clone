from django.db import models
import uuid
from Auth.models import YTUsers
from Videos.models import Channel


class LiveStream(models.Model):
    STREAM_STATUS = [
        ("live", "Live"),
        ("ended", "Ended"),
    ]

    stream_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    creator = models.ForeignKey(
        YTUsers,
        on_delete=models.CASCADE,
        related_name="live_streams"
    )

    channel = models.ForeignKey(
        Channel,
        on_delete=models.CASCADE,
        related_name="live_streams"
    )

    title = models.CharField( 
        max_length=200
    )

    description = models.TextField(
        blank=True
    )

    thumbnail = models.ImageField(
        upload_to="live_thumbnails/",
        blank=True,
        null=True
    )

    category = models.CharField(
        max_length=100,
        blank=True
    )

    status = models.CharField(
        max_length=10,
        choices=STREAM_STATUS,
        default="live"
    )

    viewer_count = models.PositiveIntegerField(
        default=0
    )

    started_at = models.DateTimeField(
        auto_now_add=True
    )

    ended_at = models.DateTimeField(
        blank=True,
        null=True
    )

    class Meta:
        ordering = ["-started_at"]

    def __str__(self):
        return self.title