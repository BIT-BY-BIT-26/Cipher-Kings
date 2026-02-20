import json
import os

from groq import Groq


PROMPT = """
You are a medical lab report assistant.
Given extracted lab test rows with status labels (normal/high/low/unknown), provide:
1) A short plain-language summary.
2) Bullet points for abnormal values first.
3) A brief caution that this is not a diagnosis.
Keep response concise and patient-friendly.
""".strip()



def generate_summary(entries: list[dict]) -> str:
    if not entries:
        return "No lab entries found to summarize."

    api_key = os.getenv("GROQ_API_KEY")
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    if not api_key:
        abnormal = [e for e in entries if e.get("status") in {"high", "low"}]
        if not abnormal:
            return "All detected values appear within the provided ranges or could not be classified."
        names = ", ".join(f"{e['test']} ({e['status']})" for e in abnormal[:6])
        return f"Detected abnormal values: {names}. Set GROQ_API_KEY to enable AI summary."

    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model=model,
        temperature=0.2,
        messages=[
            {"role": "system", "content": PROMPT},
            {
                "role": "user",
                "content": "Lab entries JSON:\n" + json.dumps(entries, indent=2),
            },
        ],
    )

    return response.choices[0].message.content.strip()
