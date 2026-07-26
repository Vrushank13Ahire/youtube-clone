from .models import YTUsers

def current_user(request):
    user = None

    if "user_id" in request.session:
        try:
            user = YTUsers.objects.get(id=request.session["user_id"])
        except YTUsers.DoesNotExist:
            pass

    return {"user": user}