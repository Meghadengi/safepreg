import os
from typing import Dict, Any

try:
    import requests
except ImportError:  # If requests is not installed, we will just skip remote LLM calls
    requests = None


def _call_llm_api(prompt: str) -> str:
    """Call an external LLM API using environment-configured URL and key.

    This is OPTIONAL: if no API key is set or the call fails, the caller should
    fall back to a rule-based explanation instead of breaking the feature.
    """
    api_url = os.environ.get("LLM_API_URL") or os.environ.get("OPENAI_API_URL") or "https://api.openai.com/v1/chat/completions"
    api_key = os.environ.get("LLM_API_KEY") or os.environ.get("OPENAI_API_KEY")

    # If no HTTP client or API key is configured, skip LLM and let caller fall back
    if requests is None or not api_key:
        return ""

    try:
        # This payload is compatible with OpenAI-style chat endpoints.
        payload = {
            "model": os.environ.get("LLM_MODEL", "gpt-4o-mini"),
            "messages": [
                {"role": "system", "content": "You are a medical assistant that explains miscarriage risk assessments in clear, empathetic language."},
                {"role": "user", "content": prompt},
            ],
            "temperature": float(os.environ.get("LLM_TEMPERATURE", 0.3)),
        }

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

        response = requests.post(api_url, json=payload, headers=headers, timeout=20)
        response.raise_for_status()
        data = response.json()

        # OpenAI-style response structure
        choices = data.get("choices") or []
        if choices:
            return choices[0].get("message", {}).get("content", "").strip()

        return ""
    except Exception:
        # On any error, just return empty and let the caller use a fallback.
        return ""


def generate_miscarriage_explanation(
    vitals: Dict[str, Any],
    calculated_features: Dict[str, Any],
    prediction: Dict[str, Any],
) -> str:
    """Generate a human-readable explanation for miscarriage risk.

    This first attempts to call an external LLM (if configured). If no LLM is
    available or the call fails, it falls back to a deterministic explanation
    string so the feature still works.
    """

    risk_level = str(prediction.get("risk_level", "unknown")).lower()
    risk_score = float(prediction.get("risk_score", 0.0))
    confidence = float(prediction.get("confidence", 0.0))
    recommendations = prediction.get("recommendations", [])

    age = vitals.get("age") or vitals.get("Age")
    sbp = vitals.get("systolic_bp") or vitals.get("SystolicBP")
    dbp = vitals.get("diastolic_bp") or vitals.get("DiastolicBP")
    bs = vitals.get("blood_sugar") or vitals.get("BS")
    temp = vitals.get("body_temp") or vitals.get("BodyTemp")
    hr = vitals.get("heart_rate") or vitals.get("HeartRate")

    pp = calculated_features.get("pulse_pressure")
    bp_ratio = calculated_features.get("bp_ratio")
    bs_sq = calculated_features.get("bs_squared")

    base_prompt = f"""A pregnant patient has undergone an AI-based miscarriage risk assessment.

Vital signs:
- Age: {age} years
- Systolic blood pressure: {sbp} mmHg
- Diastolic blood pressure: {dbp} mmHg
- Blood sugar: {bs} mmol/L
- Body temperature: {temp} °F
- Heart rate: {hr} bpm

Engineered features:
- Pulse pressure: {pp}
- BP ratio (SBP / (DBP+1)): {bp_ratio}
- Blood sugar squared: {bs_sq}

Model output:
- Risk level: {risk_level.upper()}
- Risk score (probability): {risk_score:.3f}
- Model confidence: {confidence:.3f}

Generated recommendations:
- """ + "\n- ".join(str(r) for r in recommendations) + "\n\n" + """Explain, in about 2–3 short paragraphs:
1. What this risk level generally means in simple, reassuring language.
2. Which of the above vital signs likely contributed most to this risk.
3. What the patient should do next (monitoring, lifestyle, and when to contact a doctor).

Avoid giving absolute guarantees or making a diagnosis. Always remind them to consult their healthcare provider.
"""

    # Try LLM first
    llm_text = _call_llm_api(base_prompt)
    if llm_text:
        return llm_text

    # Fallback non-LLM explanation
    if risk_level == "high":
        summary = "Your current vital signs suggest a higher-than-usual risk, so closer monitoring and prompt medical review are important."
    elif risk_level in ("mid", "medium"):
        summary = "Your results indicate a moderate level of risk. This does not mean that a miscarriage will occur, but it is a sign to be more careful and stay in close contact with your doctor."
    elif risk_level == "low":
        summary = "Your vital signs are generally within a range that the model associates with low miscarriage risk. However, no tool can completely rule out risk."
    else:
        summary = "The system could not clearly determine your risk level, so please discuss these results directly with your healthcare provider."

    rec_text = " ".join(str(r) for r in recommendations) if recommendations else "Follow regular prenatal care and your doctor's advice."

    return (
        f"Summary: {summary}\n\n"
        f"Key factors: Your blood pressure (SBP={sbp}, DBP={dbp}), blood sugar ({bs}), and heart rate ({hr}) were analyzed together. "
        f"Pulse pressure ({pp}) and BP ratio ({bp_ratio}) help the model understand how hard your heart is working. "
        f"Higher or lower values outside the usual range can increase the model's estimated risk.\n\n"
        f"Next steps: {rec_text} Always contact your doctor or emergency services if you experience bleeding, severe pain, leaking fluid, or if something feels seriously wrong."
    )
