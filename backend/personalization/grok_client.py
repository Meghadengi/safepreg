"""
Utilities for generating nutrition plans via Grok 4.1.
"""
from __future__ import annotations

import json
import logging
from typing import Dict, Any, Optional

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class GrokMealPlanError(Exception):
    """Raised when Grok fails to return a valid meal plan."""


def _build_prompt(profile: Dict[str, Any], nutrients: Dict[str, Any]) -> str:
    """Create a structured prompt for Grok."""
    symptoms = ", ".join(profile.get("symptoms") or ["none"])
    diet = profile.get("diet_type", "mixed")
    trimester = profile.get("trimester", 2)
    age = profile.get("age", "unknown")
    weight = profile.get("weight_kg", "unknown")

    return f"""
You are a prenatal nutritionist for SafePreg. Create a one-day Indian meal plan for a pregnant person.

Profile:
- Trimester: {trimester}
- Age: {age}
- Weight: {weight} kg
- Diet type: {diet}
- Symptoms/conditions: {symptoms}

Daily macronutrient targets (approx):
- Calories: {round(nutrients.get('calories', 2200))}
- Protein (g): {round(nutrients.get('protein_g', 75))}
- Carbs (g): {round(nutrients.get('carbs_g', 250))}
- Fats (g): {round(nutrients.get('fats_g', 70))}
- Iron (mg): {round(nutrients.get('iron_mg', 30))}
- Calcium (mg): {round(nutrients.get('calcium_mg', 1200))}

Requirements:
- Provide 5 meal slots (Breakfast, Mid-morning Snack, Lunch, Evening Snack, Dinner).
- Each meal should include 2-3 food items with portion size, calories, and protein grams.
- Add an optional hydration or preparation tip for each meal if relevant.
- Include a concise array \"avoid_foods\" customized for the profile (diet restrictions, symptoms, trimester safety).
- Return STRICT JSON using this schema:
{{
  "meals": [
    {{
      "name": "Breakfast",
      "time": "08:30 AM",
      "focus": "High-protein start",
      "items": [
        {{"name": "Moong dal chilla", "portion": "2 medium", "calories": 280, "protein_g": 14}},
        ...
      ],
      "tip": "Sip warm ginger water if nausea is present"
    }}
  ],
  "avoid_foods": ["raw papaya", "unpasteurized paneer"]
}}

Respond with JSON only. Do not include markdown fencing or explanations.
""".strip()


def _parse_grok_response(content: str) -> Dict[str, Any]:
    """Parse Grok JSON response safely."""
    try:
        return json.loads(content)
    except json.JSONDecodeError as exc:
        raise GrokMealPlanError(f"Invalid JSON from Grok: {exc}") from exc


def generate_grok_meal_plan(profile: Dict[str, Any], nutrients: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Call Grok 4.1 to produce a food plan.

    Returns dict with keys meals[], avoid_foods[] when successful.
    """
    api_key = getattr(settings, "GROK_API_KEY", "")
    if not api_key:
        raise GrokMealPlanError("Grok API key is not configured.")

    api_url = getattr(settings, "GROK_API_URL", "https://api.x.ai/v1/chat/completions")
    model = getattr(settings, "GROK_MODEL", "grok-4.1")

    prompt = _build_prompt(profile, nutrients)
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "You are Grok 4.1, an empathetic prenatal nutrition planner for the SafePreg app.",
            },
            {"role": "user", "content": prompt},
        ],
        "max_tokens": 900,
        "temperature": 0.4,
    }

    try:
        response = requests.post(api_url, headers=headers, json=payload, timeout=40)
    except requests.RequestException as exc:
        raise GrokMealPlanError(f"Grok network error: {exc}") from exc

    if response.status_code != 200:
        raise GrokMealPlanError(
            f"Grok API error ({response.status_code}): {response.text[:200]}"
        )

    data = response.json()
    try:
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as exc:
        raise GrokMealPlanError(f"Grok response format unexpected: {data}") from exc

    parsed = _parse_grok_response(content)

    meals = parsed.get("meals") or []
    avoid = parsed.get("avoid_foods") or []
    if not meals:
        raise GrokMealPlanError("Grok returned empty meals list.")

    return {"meals": meals, "avoid_foods": avoid}

