import json
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from .models import CustomerReview
from .data import DEALERS, REVIEWS, CARMAKES

def home(request):
    return render(request, "home.html", {"dealers": DEALERS, "reviews": REVIEWS, "user": request.user})
def about(request): return render(request, "about.html")
def contact(request): return render(request, "contact.html")
def dealer_list(request):
    state = request.GET.get("state", "")
    dealers = [d for d in DEALERS if not state or d["state"].lower() == state.lower()]
    return render(request, "dealers.html", {"dealers": dealers, "state": state})
def dealer_detail(request, dealer_id):
    dealer = next((d for d in DEALERS if d["id"] == dealer_id), None)
    if not dealer: return redirect("dealers")
    reviews = [r for r in REVIEWS if r["dealer_id"] == dealer_id]
    reviews += list(CustomerReview.objects.filter(dealer_id=dealer_id).values("id","dealer_id","car_make","purchase_date","review_text"))
    return render(request, "dealer_detail.html", {"dealer": dealer, "reviews": reviews})
def register(request):
    if request.method == "POST":
        username = request.POST.get("username","").strip()
        password = request.POST.get("password","")
        if not username or len(password) < 8:
            messages.error(request, "Enter a username and password (at least 8 characters).")
        elif User.objects.filter(username=username).exists():
            messages.error(request, "That username is already registered.")
        else:
            User.objects.create_user(username=username, password=password)
            messages.success(request, "Account created. Please log in.")
            return redirect("login")
    return render(request, "auth.html", {"mode":"register"})
def login_view(request):
    if request.method == "POST":
        user = authenticate(request, username=request.POST.get("username",""), password=request.POST.get("password",""))
        if user:
            login(request, user); return redirect("home")
        messages.error(request, "Invalid username or password.")
    return render(request, "auth.html", {"mode":"login"})
def logout_view(request):
    logout(request); return redirect("home")
@login_required
def review_form(request, dealer_id):
    dealer = next((d for d in DEALERS if d["id"] == dealer_id), None)
    if not dealer: return redirect("dealers")
    if request.method == "POST":
        text = request.POST.get("review","").strip()
        make = request.POST.get("car_make","").strip()
        date = request.POST.get("purchase_date","")
        if text and make and date:
            CustomerReview.objects.create(dealer_id=dealer_id, author=request.user, car_make=make, purchase_date=date, review_text=text)
            messages.success(request, "Your review was submitted.")
            return redirect("dealer_detail", dealer_id=dealer_id)
        messages.error(request, "Please complete every field.")
    return render(request, "review_form.html", {"dealer":dealer})
def api_dealers(request): return JsonResponse({"dealers":DEALERS})
def api_state_dealers(request, state): return JsonResponse({"dealers":[d for d in DEALERS if d["state"].lower()==state.lower()]})
def api_dealer(request, dealer_id):
    d = next((d for d in DEALERS if d["id"] == dealer_id), None)
    return JsonResponse({"dealer":d}, status=200 if d else 404)
def api_reviews(request, dealer_id):
    data = [r for r in REVIEWS if r["dealer_id"] == dealer_id]
    data += list(CustomerReview.objects.filter(dealer_id=dealer_id).values("id","dealer_id","car_make","purchase_date","review_text"))
    return JsonResponse({"reviews":data})
def api_carmakes(request): return JsonResponse({"car_makes":CARMAKES})
@csrf_exempt
def api_analyze(request):
    if request.method != "POST": return JsonResponse({"error":"POST JSON with review text"}, status=405)
    try: text = json.loads(request.body or "{}").get("review","")
    except ValueError: return JsonResponse({"error":"Invalid JSON"}, status=400)
    words = set(text.lower().split())
    positive = {"great","good","friendly","helpful","smooth","excellent","clear","professional","fantastic"}
    negative = {"bad","poor","rude","terrible","slow","problem","unhelpful"}
    score = len(words & positive) - len(words & negative)
    sentiment = "positive" if score > 0 else "negative" if score < 0 else "neutral"
    return JsonResponse({"sentiment":sentiment,"score":score})


@csrf_exempt
def api_login(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST JSON with username and password"}, status=405)
    try:
        payload = json.loads(request.body or "{}")
    except ValueError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))
    if not username or not password:
        return JsonResponse({"error": "Username and password are required"}, status=400)
    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({"error": "Invalid credentials"}, status=401)
    login(request, user)
    return JsonResponse({"message": "Login successful", "username": user.username})


@csrf_exempt
def api_logout(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST to log out"}, status=405)
    logout(request)
    return JsonResponse({"message": "Logout successful"})
