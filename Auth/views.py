from LiveStreams.models import LiveStream
from django.shortcuts import render,redirect
from .models import YTUsers
from django.contrib import messages
from Videos.models import Video,Subscription, Channel
from Advertisement.models import Advertise
from Premium.utils import has_premium

# Create your views here.

def home(request):
    user = None 
    if "user_id" in request.session:
        try:
            user = YTUsers.objects.get(id=request.session["user_id"])
        except YTUsers.DoesNotExist:
            user = None

    if user:
        channel_ids = Subscription.objects.filter(subscriber=user).values_list("channel_id",flat=True)
        subscribed_videos = Video.objects.filter(visibility="public",channel_id__in=channel_ids).order_by("-uploaded_at")
        other_videos = Video.objects.filter(visibility="public").exclude(channel_id__in=channel_ids
        ).order_by("-uploaded_at")

        home_videos = list(subscribed_videos) + list(other_videos)
    else:
        home_videos = Video.objects.filter(visibility="public").order_by("-uploaded_at")

    user_has_premium = False
    if user:
        user_has_premium = has_premium(user)
        
    ads = Advertise.objects.filter( ).order_by("?").first()

    channels = Channel.objects.filter(subscription_records__subscriber=user)

    live_streams = LiveStream.objects.filter(status="live")

    return render(request, "home.html", {
        "user": user,
        "videos": home_videos,
        "ads":ads,
        "user_has_premium": user_has_premium,
        "channels":channels,
        "live_streams":live_streams
    })

def sign_in_route(request):
    return render(request, 'auth_templates/signin.html')

def sign_up_route(request):
    return render(request, 'auth_templates/signup.html')

def sign_up(request):
    if request.method == 'POST':
        first_name = request.POST.get('first_name')
        last_name = request.POST.get('last_name')
        email = request.POST.get('email')
        password = request.POST.get('password')
        confirm_password = request.POST.get('confirm_password')
        mobile = request.POST.get('mobile')
        country = request.POST.get('country')
        date_of_birth = request.POST.get('date_of_birth')
        profile_pic = request.FILES.get('profile_pic')

        user = YTUsers(
            first_name=first_name,
            last_name=last_name,
            email=email,
            password=password,
            phone_number=mobile,
            country=country,
            date_of_birth=date_of_birth,
            profile_picture=profile_pic
        )
        user.save()
        print("Saved")

        return redirect('sign_in_route')

    return render(request, 'auth/signup.html')

def sign_in(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')

        try:
            user = YTUsers.objects.get(email=email)

            if user.password == password:
                request.session['user_id'] = str(user.id)
                return redirect('home')
            else:
                messages.error(request, "Incorrect password.")
                return redirect('sign_in_route')

        except YTUsers.DoesNotExist:
            messages.error(request, "No account found with this email.")
            return redirect('sign_in_route')

    return render(request, 'auth/signin.html')

def logout(request):
    request.session.flush()
    return redirect("home")






