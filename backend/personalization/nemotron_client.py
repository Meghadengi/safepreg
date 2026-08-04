import json
import logging
import re
from typing import Any, Dict, List

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

DEFAULT_NEMOTRON_KEY = "Your_Default_Nemotron_API_Key"  # Replace with your actual default key if needed


class NemotronPlanError(Exception):
    """Raised when the Nemotron API cannot return a usable plan."""


def generate_nemotron_plan(profile_snapshot: Dict[str, Any], target_date: str | None = None) -> Dict[str, Any]:
    """
    Call NVIDIA Nemotron (via OpenRouter) to obtain a personalized plan.

    Args:
        profile_snapshot: Dict with normalized profile data.
        target_date: Optional ISO date string for context.

    Returns:
        Dict containing nutrition and yoga plan data.
    """
    api_key = getattr(settings, 'NEMOTRON_API_KEY', '') or DEFAULT_NEMOTRON_KEY
    api_url = getattr(settings, 'NEMOTRON_API_URL', 'https://openrouter.ai/api/v1/chat/completions')
    model_name = getattr(settings, 'NEMOTRON_MODEL', 'nvidia/nemotron-nano-12b-v2-vl:free')

    if not api_key:
        raise NemotronPlanError("Nemotron API key is missing. Provide NEMOTRON_API_KEY.")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "HTTP-Referer": getattr(settings, 'FRONTEND_URL', 'http://localhost:3000'),
        "X-Title": "SafePreg Personalized Plan",
        "Content-Type": "application/json",
    }

    payload = {
        "model": model_name,
        "temperature": 0.4,
        "max_tokens": 1400,
        "messages": _build_messages(profile_snapshot, target_date),
    }

    try:
        response = requests.post(api_url, headers=headers, json=payload, timeout=60)
    except requests.RequestException as exc:
        raise NemotronPlanError(f"Network error calling Nemotron API: {exc}") from exc

    if response.status_code != 200:
        raise NemotronPlanError(
            f"Nemotron API error ({response.status_code}): {response.text[:500]}"
        )

    try:
        data = response.json()
        content = data['choices'][0]['message']['content']
    except (ValueError, KeyError, IndexError) as exc:
        raise NemotronPlanError("Nemotron response is malformed.") from exc

    parsed = _extract_json_payload(content)
    if not parsed:
        raise NemotronPlanError("Nemotron response did not contain valid JSON.")
    return parsed


def _build_messages(profile_snapshot: Dict[str, Any], target_date: str | None) -> List[Dict[str, str]]:
    """Create structured prompt messages for the LLM."""
    profile_json = json.dumps(profile_snapshot, indent=2, default=str)
    date_text = target_date or "today"

    guidance = (
        "You are a certified prenatal nutritionist and yoga therapist. "
        "Generate a detailed pregnancy-focused daily plan using the provided profile fields. "
        "All recommendations must be safe for the specified trimester and respect the region's cuisine. "
        "ALWAYS return a single JSON object with the exact structure described. "
        "Do not include markdown code fences or commentary."
    )

    schema_description = """
{
  "nutrition": {
    "summary": "Short sentence on the day's focus",
    "calories": 0,
    "protein_g": 0,
    "carbs_g": 0,
    "fats_g": 0,
    "iron_mg": 0,
    "calcium_mg": 0,
    "folic_acid_mcg": 0,
    "vitamin_d_iu": 0,
    "hydration_liters": 0,
    "meals": [
      {
        "name": "Breakfast",
        "time": "08:00 AM",
        "items": [
          {
            "name": "Dish",
            "portion": "1 cup",
            "calories": 0,
            "protein_g": 0,
            "notes": "Optional serving notes"
          }
        ],
        "tips": "Optional tailored advice"
      }
    ],
    "avoid_foods": ["snake_gourd", "raw_fish"]
  },
  "yoga": {
    "consult_physician": false,
    "reason": "",
    "morning": [
      {
        "pose": "Cat-Cow",
        "description": "How to perform safely",
        "duration_s": 120,
        "benefits": "Relieves back tension",
        "contraindications": "None",
        "notes": "Breathe slowly"
      }
    ],
    "evening": [
      {
        "pose": "Butterfly Pose",
        "description": "Sit with soles together",
        "duration_s": 180,
        "benefits": "Hip opening",
        "contraindications": "Severe pelvic pain",
        "notes": "Use cushion for support"
      }
    ]
  },
  "consult_physician": false,
  "physician_reason": ""
}
"""

    user_prompt = (
        f"DATE: {date_text}\n"
        f"PROFILE DATA:\n{profile_json}\n\n"
        "Requirements:\n"
        "1. Honor dietary preference, trimester safety, current weight and vitals.\n"
        "2. Suggest meals that align with the region/cuisine from the address when possible.\n"
        "3. Provide macronutrient + micronutrient targets matching pregnancy needs.\n"
        "4. Yoga sessions must avoid risky poses for trimester or noted complications.\n"
        "5. If vitals suggest risk (eg high BP, low hemoglobin), set consult_physician=true and explain.\n"
        "6. Respond ONLY with JSON following the schema."
    )

    return [
        {"role": "system", "content": guidance},
        {"role": "user", "content": f"Schema:\n{schema_description}"},
        {"role": "user", "content": user_prompt},
    ]


def _extract_json_payload(text: str) -> Dict[str, Any] | None:
    """Parse JSON from the LLM response, even if extra text is present."""
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    match = re.search(r'\{.*\}', text, re.DOTALL)
    if not match:
        return None
    snippet = match.group(0)
    try:
        return json.loads(snippet)
    except json.JSONDecodeError:
        logger.debug("Failed to parse extracted JSON snippet.")
        return None
