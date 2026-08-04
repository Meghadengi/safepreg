from django.apps import AppConfig


class PersonalizationConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'personalization'
    verbose_name = 'Personalized Plans'

    def ready(self):
        """Import signals when app is ready"""
        import personalization.signals
