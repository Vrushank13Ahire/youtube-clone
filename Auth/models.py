from django.db import models
import uuid

class YTUsers(models.Model):
    id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)  ###
    channel_name = models.CharField(max_length=100, blank=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50,blank=True)
    phone_number = models.CharField(max_length=15,blank=True,null=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/',default='profile_pictures/default.png')
    date_of_birth = models.DateField(blank=True,null=True)
    country = models.CharField(max_length=100,blank=True)
    is_email_verified = models.BooleanField(default=False)  ###
    is_phone_verified = models.BooleanField(default=False)  ###
    account_status = models.CharField(max_length=20,default="ACTIVE")  ###
    premium_status = models.BooleanField(default=False)  ###
    premium_expiry = models.DateTimeField(blank=True,null=True)  ###
    last_login = models.DateTimeField(blank=True,null=True)  ###
    created_at = models.DateTimeField(auto_now_add=True)  ###
    updated_at = models.DateTimeField(auto_now=True)  ###

    def __str__(self):
        return self.first_name