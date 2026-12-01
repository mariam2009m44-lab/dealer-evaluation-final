from django.db import models
from django.contrib.auth.models import User

class CustomerReview(models.Model):
    dealer_id = models.IntegerField()
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    car_make = models.CharField(max_length=80)
    purchase_date = models.DateField()
    review_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return f"Review for dealer {self.dealer_id} by {self.author.username}"
