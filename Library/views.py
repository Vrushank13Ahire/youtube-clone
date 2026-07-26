from django.shortcuts import render, redirect
from Auth.models import YTUsers
from Videos.models import VideoLike

# Create your views here.

def liked_videos(request):
    if 'user_id' not in request.session:
        return redirect('sign_in_route')

    user = YTUsers.objects.get(id=request.session["user_id"])
    liked_videos = VideoLike.objects.filter(
        user_id=user.id
    ).select_related("video")
    print(liked_videos)
    

    return render(request,'library_templates/liked_videos.html',{"liked_videos":liked_videos})

def play_all_liked(request):

    if "user_id" not in request.session:
        return redirect("sign_in_route")

    user = YTUsers.objects.get(id=request.session["user_id"])

    likes = VideoLike.objects.filter(user=user).select_related("video")

    queue = [str(like.video.video_id) for like in likes]

    if not queue:
        return redirect("library:liked_videos")

    request.session["current_queue"] = queue
    request.session["current_queue_index"] = 0

    return redirect("Videos:watch_video", video_id=queue[0])