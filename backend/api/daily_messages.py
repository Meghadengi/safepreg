import csv
from datetime import timedelta
from functools import lru_cache
from pathlib import Path

from django.conf import settings
from django.utils import timezone

CSV_FILENAME = 'daily_baby_messages_280_days.csv'
CSV_PATH = Path(settings.BASE_DIR) / 'media' / CSV_FILENAME
MAX_GESTATIONAL_DAYS = 280
MAX_LMP_AGE_DAYS = 294  # allow up to 42 weeks


class DailyMessageNotFound(Exception):
    """Raised when a requested day is missing in the CSV."""


def _coerce_int(value, default=0):
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


@lru_cache(maxsize=1)
def _load_daily_messages():
    """Load the CSV once and cache it in-memory."""
    messages = {}
    if not CSV_PATH.exists():
        return messages

    with open(CSV_PATH, encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            day_number = _coerce_int(row.get('day'))
            if day_number <= 0:
                continue

            messages[day_number] = {
                'day': day_number,
                'week': _coerce_int(row.get('week')),
                'day_of_week': (row.get('day_of_week') or '').strip(),
                'month': _coerce_int(row.get('month')),
                'scientific_update': (row.get('scientific_update') or '').strip(),
                'message_from_baby': (row.get('message_from_baby') or '').strip(),
                'mental_health_support': (row.get('mental_health_support') or '').strip(),
                'next_milestone': (row.get('next_milestone') or '').strip(),
                'next_milestone_in_days': _coerce_int(row.get('next_milestone_in_days')),
            }
    return messages


def get_message_for_day(day_number):
    day_number = max(1, min(day_number, MAX_GESTATIONAL_DAYS))
    return _load_daily_messages().get(day_number)


def get_all_messages():
    messages = _load_daily_messages()
    return [messages[day] for day in sorted(messages.keys())]


def calculate_gestational_day(lmp_date, reference_date=None):
    if not lmp_date:
        return None

    today = reference_date or timezone.now().date()
    delta = (today - lmp_date).days + 1
    if delta < 1:
        return 1
    return min(delta, MAX_GESTATIONAL_DAYS)


def estimate_due_date(lmp_date):
    if not lmp_date:
        return None
    return lmp_date + timedelta(days=MAX_GESTATIONAL_DAYS)


def validate_lmp_date(lmp_date):
    """Ensure the LMP date is realistic (not too far in past/future)."""
    today = timezone.now().date()
    if lmp_date > today:
        raise ValueError('LMP date cannot be in the future.')

    age_days = (today - lmp_date).days
    if age_days > MAX_LMP_AGE_DAYS:
        raise ValueError('LMP date should be within the last 42 weeks.')

    return True
