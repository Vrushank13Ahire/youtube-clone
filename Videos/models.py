from django.db import models
import uuid
from Auth.models import YTUsers


class Video(models.Model):

    VISIBILITY_CHOICES = [
        ("public", "Public"),
        ("private", "Private"),
        ("unlisted", "Unlisted"),
    ]

    video_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    creator = models.ForeignKey(YTUsers,on_delete=models.CASCADE,related_name="videos")
    channel = models.ForeignKey('Channel',on_delete=models.CASCADE,related_name="videos")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    video_url = models.URLField(max_length=5000)
    thumbnail_url = models.URLField(max_length=5000)
    video_public_id = models.CharField(max_length=300)
    thumbnail_public_id = models.CharField(max_length=300)
    duration = models.DurationField(
    null=True,
    blank=True
)
    views = models.PositiveBigIntegerField(default=0)
    likes = models.PositiveBigIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    visibility = models.CharField(max_length=20,default="public",choices=VISIBILITY_CHOICES,)

    def __str__(self):
        return self.title


class Channel(models.Model):
    channel_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    user_id = models.OneToOneField(YTUsers,on_delete=models.CASCADE,related_name="channel")
    channel_name = models.CharField(max_length=100)
    channel_description = models.TextField(blank=True)
    channel_logo = models.ImageField(upload_to="ch_logo/")
    subscribers = models.PositiveBigIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    handle = models.CharField(max_length=50,unique=True)

    def __str__(self):
        return self.channel_name


class Comment(models.Model):
    comment_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    video = models.ForeignKey(Video,on_delete=models.CASCADE,related_name="comments")
    user = models.ForeignKey(YTUsers,on_delete=models.CASCADE,related_name="comments")
    comment = models.TextField()
    parent = models.ForeignKey("self",on_delete=models.CASCADE,null=True,blank=True,related_name="replies")
    likes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.comment[:30]


class VideoView(models.Model):
    view_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    video = models.ForeignKey(Video,on_delete=models.CASCADE,related_name="view_records")
    user = models.ForeignKey(YTUsers,on_delete=models.CASCADE,null=True,blank=True)
    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-viewed_at"]


class VideoLike(models.Model):
    like_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    video = models.ForeignKey(Video,on_delete=models.CASCADE,related_name="video_likes")
    user = models.ForeignKey(YTUsers,on_delete=models.CASCADE,related_name="liked_videos")
    liked_at = models.DateTimeField(auto_now_add=True) 

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["video", "user"],
                name="unique_video_like"
            )
        ]

    def __str__(self):
        return f"{self.user.first_name} liked {self.video.title}"


class Subscription(models.Model):
    subscription_id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    subscriber = models.ForeignKey(YTUsers,on_delete=models.CASCADE,related_name="subscriptions")
    channel = models.ForeignKey(Channel,on_delete=models.CASCADE,related_name="subscription_records")
    subscribed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["subscriber", "channel"],
                name="unique_channel_subscription"
            )
        ]

    def __str__(self):
        return f"{self.subscriber.first_name} subscribed to {self.channel.channel_name}"