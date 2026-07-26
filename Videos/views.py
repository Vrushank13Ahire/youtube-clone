from django.shortcuts import render,redirect, get_object_or_404
from .models import YTUsers
from Videos.models import Video, Comment, VideoView, VideoLike, Channel,Subscription
from django.http import JsonResponse
from Advertisement.models import Advertise
from django.utils import timezone
from datetime import timedelta
from django.contrib import messages
from django.db.models import Q
from Premium.utils import has_premium
import random
from django.db.models import Case, When, Value, IntegerField
# pyrefly: ignore [missing-import]
import cloudinary

# Create your views here.

def upload_video_check(request):
    # User not logged in
    if "user_id" not in request.session:
        return redirect("sign_in_route")
    user = YTUsers.objects.get(id=request.session["user_id"])

    # No channel
    if not Channel.objects.filter(user_id=user.id).exists():
        return render(request,"creators_templates/channel.html",
        {
            "user": user,
            "show_channel_popup": True
        }
    )
    channel = Channel.objects.get(user_id=user.id)
    videos = Video.objects.filter(channel=channel).order_by("-uploaded_at")
    # Everything OK
    return render(request, 'creators_templates/channel.html' ,{'user':user,'channel':channel,'videos':videos})

def upload_video(request):

    # Check if user is logged in
    if "user_id" not in request.session:
        return redirect("login")

    # Get the logged-in user
    user = YTUsers.objects.get(id=request.session["user_id"])

    # Check if channel exists
    if not Channel.objects.filter(user_id=user.id).exists():
        return redirect("create_channel")

    channel = Channel.objects.get(user_id=user.id)


    if request.method == "POST":

        title = request.POST.get("title")
        description = request.POST.get("description")
        thumbnail = request.FILES.get("thumbnail")
        video = request.FILES.get("video")

        video_upload = cloudinary.uploader.upload(
            video,
            resource_type="video",
            folder="youtube_clone/videos"
        )

        # Upload thumbnail to Cloudinary
        thumbnail_upload = cloudinary.uploader.upload(
            thumbnail,
            resource_type="image",
            folder="youtube_clone/thumbnails"
        )

        Video.objects.create(title=title,
                        description=description,
                        creator=user,
                        channel=channel,
                        video_url=video_upload["secure_url"],
                        thumbnail_url=thumbnail_upload["secure_url"],
                        video_public_id=video_upload["public_id"],
                        thumbnail_public_id=thumbnail_upload["public_id"],
                        duration=timedelta(seconds=video_upload["duration"])
                        )

        messages.success(request, "Video uploaded successfully!")

        return redirect("home")

    return render(request, "channel.html",{
        "channel": channel
    })


def delete_video(request, video_id):

    # Allow only POST requests
    if request.method != "POST":
        return redirect("home")

    # Check if user is logged in
    if "user_id" not in request.session:
        messages.error(request, "Please sign in first.")
        return redirect("login")

    # Get logged in user
    try:
        user = YTUsers.objects.get(id=request.session["user_id"])
    except YTUsers.DoesNotExist:
        messages.error(request, "Invalid session.")
        return redirect("login")

    # Get video
    video = get_object_or_404(Video, video_id=video_id)

    # Check ownership
    if video.creator != user:
        messages.error(request, "You are not allowed to delete this video.")
        return redirect("watch_video", video_id=video.video_id)

    try:
        # Delete video from Cloudinary
        cloudinary.uploader.destroy(
            video.video_public_id,
            resource_type="video"
        )

        # Delete thumbnail from Cloudinary
        cloudinary.uploader.destroy(
            video.thumbnail_public_id,
            resource_type="image"
        )

        # Delete database record
        video.delete()

        messages.success(request, "Video deleted successfully.")

    except Exception as e:
        messages.error(request, f"Error deleting video: {str(e)}")

    return redirect("home")


def create_channel(request):

    if "user_id" not in request.session:
        return redirect("login")

    user = YTUsers.objects.get(id=request.session["user_id"])
    print("Info fetched")

    try:
        channel = user.channel
        # Channel already exists
        return redirect("upload_video")

    except Channel.DoesNotExist:
    # No channel exists, so create one
        if request.method == "POST":
            Channel.objects.create(
                user_id=user,
                channel_name=request.POST["channel_name"],
                channel_description=request.POST.get("channel_description", ""),
                channel_logo=request.FILES["channel_logo"],
                handle=request.POST["handle"],
            )
            channel = Channel.objects.get(user_id=user.id)
            videos = Video.objects.filter(channel=channel).order_by("-uploaded_at")
            # Everything OK
            return render(request, 'creators_templates/channel.html' ,{'channel':channel,'videos':videos})

    return redirect("home")


def toggle_subscription(request, channel_id):

    # User must be logged in
    if "user_id" not in request.session:
        return redirect("sign_in_route")

    # Get logged in user
    user = get_object_or_404(YTUsers, id=request.session["user_id"])

    # Get channel
    channel = get_object_or_404(Channel, channel_id=channel_id)

    # Prevent subscribing to own channel
    if channel.user_id == user:
        return redirect("watch_video", video_id=request.POST.get("video_id"))

    # Check if already subscribed
    subscription = Subscription.objects.filter(subscriber=user,channel=channel).first()

    if subscription:
        # Unsubscribe
        subscription.delete()

        if channel.subscribers > 0:
            channel.subscribers -= 1
            channel.save()

    else:
        # Subscribe
        Subscription.objects.create(subscriber=user,channel=channel)
        channel.subscribers += 1
        channel.save()

    # Return to the same video
    return redirect("Videos:watch_video", video_id=request.POST.get("video_id"))

def search_results(request):
    return render(request,'search_results.html')


def search_videos(request):
    logged_in_user = None
    if "user_id" in request.session:
        try:
            logged_in_user = YTUsers.objects.get(id=request.session["user_id"])
        except YTUsers.DoesNotExist:
            pass

    ads = Advertise.objects.all()
    query = request.GET.get("q", "").strip()

    videos = Video.objects.none()

    if query:
        videos = Video.objects.filter(

        Q(title__icontains=query) |

        Q(description__icontains=query) |

        Q(channel__channel_name__icontains=query) 

        #Q(category__icontains=query)

        ).distinct()

    user_has_premium = False
    if logged_in_user:
        user_has_premium = has_premium(logged_in_user)

    return render(request, "search_results.html", {
        "user": logged_in_user,
        "videos": videos,
        "query": query,
        "ads":ads,
        "user_has_premium":user_has_premium
    })


def watch_video(request, video_id):
    video = get_object_or_404(Video, video_id=video_id)
    print("Video:",video)
    logged_in_user = None
    if "user_id" in request.session:
        try:
            logged_in_user = YTUsers.objects.get(id=request.session["user_id"])
        except YTUsers.DoesNotExist:
            pass

    user_has_premium = False
    if logged_in_user:
        user_has_premium = has_premium(logged_in_user)

    print("Logged in user:", logged_in_user)
    print("=" * 50)

    videos = Video.objects.order_by('-uploaded_at')

    if request.method == "POST":
        text = request.POST.get("comment")
        print("Comment:", text)
        if text == "" or None:
            print("Empty comment")
            return redirect('Videos:watch_video', video_id=video_id)

        Comment.objects.create(video=video,user=logged_in_user,comment=text)

    comments = video.comments.filter(parent=None)

    if logged_in_user:
        already_viewed = VideoView.objects.filter(video=video,user=logged_in_user).exists()

        if not already_viewed:
            VideoView.objects.create(video=video,user=logged_in_user)
            video.views += 1
            video.save(update_fields=["views"])

    video.views = video.view_records.count()
    video.save(update_fields=["views"])

    is_subscribed = False
    if logged_in_user:
        is_subscribed = Subscription.objects.filter(subscriber=logged_in_user,channel=video.channel).exists()

    # =====================ADS LOGIC====================
    ads = Advertise.objects.all()

    ad = None
    show_ad = False

    if not user_has_premium:
        counter = request.session.get("video_counter", 0)
        counter += 1
        if counter >= 3:
            show_ad = True
            counter = 0
            active_ads = Advertise.objects.filter()
            if active_ads.exists():
                ad = random.choice(active_ads)

        request.session["video_counter"] = counter
        request.session["video_counter"] = counter

    # ===================== PLAY ALL / PLAYLIST QUEUE SUPPORT =====================
    # If a "Play All" queue exists in the session, work out whether there is a
    # next video to auto-advance to once the current one finishes.
    next_video = None
    queue = request.session.get("current_queue")
 
    if queue:
        current_id = str(video_id)
 
        if current_id in queue:
            current_index = queue.index(current_id)
            request.session["current_queue_index"] = current_index
 
            if current_index + 1 < len(queue):
                next_video = queue[current_index + 1]
            else:
                # Last video in the queue finished/opened - clear the queue.
                del request.session["current_queue"]
                del request.session["current_queue_index"]
    # ===============================================================================
 
    # ===================== CATEGORY CHIP SUPPORT =====================
    # Category is read from the query string (?category=music, etc.) and
    # matched against the existing title/description fields, since there
    # is no dedicated category field/model on Video. "All" (or no value)
    # means no category filtering/prioritization is applied.
    selected_category = request.GET.get("category", "").strip().lower()
    if selected_category == "all":
        selected_category = ""
 
    home_videos = Video.objects.filter(visibility="public")
    user = logged_in_user
 
    if user:
 
        channel_ids = Subscription.objects.filter(
            subscriber=user
        ).values_list(
            "channel_id",
            flat=True
        )
 
        # Rank subscribed-channel videos above the rest, done in the DB
        # instead of building two querysets and concatenating them in Python.
        home_videos = home_videos.annotate(
            is_subscribed=Case(
                When(channel_id__in=channel_ids, then=Value(1)),
                default=Value(0),
                output_field=IntegerField(),
            )
        )
        order_fields = ["-is_subscribed"]
 
    else:
        order_fields = []
 
    if selected_category:
        # Videos whose title or description mentions the selected category
        # are ranked first; everything else still appears underneath.
        category_match = Case(
            When(
                title__icontains=selected_category,
                then=Value(1),
            ),
            When(
                description__icontains=selected_category,
                then=Value(1),
            ),
            default=Value(0),
            output_field=IntegerField(),
        )
        home_videos = home_videos.annotate(is_category_match=category_match)
        order_fields = ["-is_category_match"] + order_fields
 
    order_fields.append("-uploaded_at")
    home_videos = home_videos.order_by(*order_fields)
 
    user_has_premium = False
    if user:
        user_has_premium = has_premium(user)
        
    ads = Advertise.objects.filter( ).order_by("?").first()
 
    return render(request, "video_play.html", {
        "videos": home_videos,
        "ads":ads, 
        "video":video,
        "user_has_premium": user_has_premium,
        "selected_category": selected_category,
        "comments":comments,
        "is_subscribed":is_subscribed
    })


def toggle_like(request, video_id):

    if "user_id" not in request.session:
        return redirect("sign_in_route")

    user = get_object_or_404(
        YTUsers,
        id=request.session["user_id"]
    )

    video = get_object_or_404(
        Video,
        video_id=video_id
    )

    videos = Video.objects.order_by('-uploaded_at')
    comments = video.comments.filter(parent=None)

    like = VideoLike.objects.filter(
        video=video,
        user=user
    )

    if like.exists():

        like.delete()

        if video.likes > 0:
            video.likes -= 1

    else:

        VideoLike.objects.create(
            video=video,
            user=user
        )

        video.likes += 1

    video.save()

    return render(request,'video_play.html',{'video': video,'videos': videos,'comments': comments})


def upload_video(request):

    # Check if user is logged in
    if "user_id" not in request.session:
        return redirect("login")

    # Get the logged-in user
    user = YTUsers.objects.get(id=request.session["user_id"])

    # Check if channel exists
    if not Channel.objects.filter(user_id=user.id).exists():
        return redirect("create_channel")

    channel = Channel.objects.get(user_id=user.id)


    if request.method == "POST":

        title = request.POST.get("title")
        description = request.POST.get("description")
        thumbnail = request.FILES.get("thumbnail")
        video = request.FILES.get("video")

        video_upload = cloudinary.uploader.upload(
            video,
            resource_type="video",
            folder="youtube_clone/videos"
        )

        # Upload thumbnail to Cloudinary
        thumbnail_upload = cloudinary.uploader.upload(
            thumbnail,
            resource_type="image",
            folder="youtube_clone/thumbnails"
        )

        Video.objects.create(title=title,
                        description=description,
                        creator=user,
                        channel=channel,
                        video_url=video_upload["secure_url"],
                        thumbnail_url=thumbnail_upload["secure_url"],
                        video_public_id=video_upload["public_id"],
                        thumbnail_public_id=thumbnail_upload["public_id"],
                        duration=timedelta(seconds=video_upload["duration"])
                        )

        messages.success(request, "Video uploaded successfully!")

        return redirect("home")

    return render(request, "channel.html",{
        "channel": channel
    })
