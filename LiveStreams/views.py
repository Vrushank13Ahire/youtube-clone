from django.shortcuts import render, redirect, get_object_or_404
from django.utils import timezone

from Auth.models import YTUsers
from Videos.models import Channel, Video
from .models import LiveStream


def go_live_route(request):
    if "user_id" not in request.session:
        return redirect("sign_in_route") 
    return render(request,"streaming_templates/go_live.html")

def go_live(request):
    """
    Display Go Live form and create a live stream.
    """

    try:
        user = YTUsers.objects.get(id=request.session["user_id"])
    except YTUsers.DoesNotExist:
        return redirect("sign_in_route")

    # Check if user has a channel
    try:
        channel = Channel.objects.get(user_id=user)
    except Channel.DoesNotExist:
        return redirect("Videos:create_channel")  # Update to your create channel URL

    if request.method == "POST":

        title = request.POST.get("title")
        description = request.POST.get("description")
        category = request.POST.get("category")
        thumbnail = request.FILES.get("thumbnail")

        stream = LiveStream.objects.create(
            creator=user,
            channel=channel,
            title=title,
            description=description,
            category=category,
            thumbnail=thumbnail,
            status="live"
        )

        return redirect(
            "LiveStreams:broadcast",
            stream_id=stream.stream_id
        )

    return render(request, "streaming_templates/go_live.html")


def broadcast(request, stream_id):
    """
    Creator's broadcast page.
    """

    if "user_id" not in request.session:
        return redirect("login")

    try:
        user = YTUsers.objects.get(id=request.session["user_id"])
    except YTUsers.DoesNotExist:
        return redirect("login")

    stream = get_object_or_404(
        LiveStream,
        stream_id=stream_id
    )

    # Only the creator can broadcast
    if stream.creator != user:
        return redirect("home")   # Change if your home URL name is different

    return render(
        request,
        "streaming_templates/broadcast.html",
        {
            "stream": stream,
        },
    )


def watch_stream(request, stream_id):
    """
    Viewer page.
    """

    stream = get_object_or_404(
        LiveStream,
        stream_id=stream_id,
    )

    if stream.status != "live":
        return render(
            request,
            "live/stream_ended.html",
            {
                "stream": stream,
            },
        )

    videos = Video.objects.order_by('-uploaded_at') 

    return render(
        request,
        "streaming_templates/viewer.html",
        {
            "stream": stream,
            "videos": videos,
        },
    )


def end_stream(request, stream_id):
    """
    End a live stream.
    """

    if "user_id" not in request.session:
        return redirect("sign_in_route")

    try:
        user = YTUsers.objects.get(id=request.session["user_id"])
    except YTUsers.DoesNotExist:
        return redirect("sign_in_route")

    stream = get_object_or_404(
        LiveStream,
        stream_id=stream_id,
        creator=user,
    )

    stream.status = "ended"
    stream.ended_at = timezone.now()
    stream.viewer_count = 0
    stream.save()

    return render(request,"streaming_templates/go_live.html")   # Change if your home URL name is different