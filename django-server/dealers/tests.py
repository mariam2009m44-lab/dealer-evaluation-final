from django.test import TestCase
from django.urls import reverse

class SiteSmokeTests(TestCase):
    def test_home_page_shows_dealers(self):
        response = self.client.get(reverse("home"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Kansas City Motors")
    def test_dealer_list_and_state_filter(self):
        response = self.client.get(reverse("dealers"), {"state": "Kansas"})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Kansas City Motors")
        self.assertNotContains(response, "Metro Auto Group")
    def test_registration_and_login(self):
        response = self.client.post(reverse("register"), {"username":"testuser","password":"strong-pass-123"})
        self.assertEqual(response.status_code, 302)
        response = self.client.post(reverse("login"), {"username":"testuser","password":"strong-pass-123"})
        self.assertEqual(response.status_code, 302)
    def test_review_page_requires_login(self):
        response = self.client.get(reverse("review_form", args=[1]))
        self.assertEqual(response.status_code, 302)
