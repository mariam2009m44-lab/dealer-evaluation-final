from django.contrib import admin
from django.urls import path
from dealers import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", views.home, name="home"),
    path("about/", views.about, name="about"),
    path("contact/", views.contact, name="contact"),
    path("register/", views.register, name="register"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("dealers/", views.dealer_list, name="dealers"),
    path("dealer/<int:dealer_id>/", views.dealer_detail, name="dealer_detail"),
    path("dealer/<int:dealer_id>/review/", views.review_form, name="review_form"),
    path("api/fetchDealers/", views.api_dealers),
    path("api/fetchDealers/<str:state>/", views.api_state_dealers),
    path("api/fetchDealer/<int:dealer_id>/", views.api_dealer),
    path("api/fetchReviews/dealer/<int:dealer_id>/", views.api_reviews),
    path("api/carmakes/", views.api_carmakes),
    path("api/analyze/", views.api_analyze),\n    path("api/login/", views.api_login),\n    path("api/logout/", views.api_logout),
]
