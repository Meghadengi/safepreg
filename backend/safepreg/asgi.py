"""
ASGI config for safepreg project.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'safepreg.settings')

application = get_asgi_application()
