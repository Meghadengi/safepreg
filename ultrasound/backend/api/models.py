from django.db import models


class Analysis(models.Model):
    image = models.ImageField(upload_to='uploads/')
    fetal_condition = models.CharField(max_length=50)
    growth_status = models.CharField(max_length=50)
    risk_level = models.CharField(max_length=20)
    raw_scores = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Analysis {self.id} - {self.fetal_condition} ({self.created_at})"
