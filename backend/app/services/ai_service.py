import os
import json
import re
import random
from loguru import logger
from google import genai
from mistralai.client import Mistral

# Configure Gemini Client
gemini_api_key = os.getenv("GEMINI_API_KEY")
gemini_client = None
if gemini_api_key:
    try:
        gemini_client = genai.Client(api_key=gemini_api_key)
    except Exception as e:
        logger.error(f"Failed to initialize Gemini Client: {e}")

# Configure Mistral Client
mistral_api_key = os.getenv("MISTRAL_API_KEY")
mistral_client = None
if mistral_api_key:
    try:
        mistral_client = Mistral(api_key=mistral_api_key)
    except Exception as e:
        logger.error(f"Failed to initialize Mistral Client: {e}")

FALLBACK_CAPTIONS = [
    {"top": "When the code works on first try", "bottom": "Must be a bug somewhere"},
    {"top": "Me: I'll fix it in 5 minutes", "bottom": "Me 3 hours later"},
    {"top": "It works on my machine", "bottom": "Ship the machine"},
    {"top": "When the PM says just a small change", "bottom": "Requires full rewrite"},
    {"top": "99 bugs in the code", "bottom": "Fix one, 127 bugs remain"},
    {"top": "Jira ticket assigned on Friday 4:59 PM", "bottom": "Due Monday morning"},
    {"top": "Senior dev: this is simple", "bottom": "Junior dev staring at screen for 6 hours"},
    {"top": "The code in production", "bottom": "The code in the repo"},
    {"top": "When you finally exit VIM", "bottom": "Accidentally open it again"},
    {"top": "Stack Overflow is down", "bottom": "Entire dev team stops working"},
    {"top": "Write tests they said", "bottom": "It will be fun they said"},
    {"top": "Legacy code with no comments", "bottom": "Written by me 6 months ago"},
    {"top": "AI will replace developers", "bottom": "AI can't even center a div"},
    {"top": "Pushed directly to main", "bottom": "On a Friday afternoon"},
    {"top": "Works in dev", "bottom": "Explodes in production"},
    {"top": "The documentation", "bottom": "The actual behavior"},
    {"top": "Undefined is not a function", "bottom": "JavaScript developers"},
    {"top": "When the client says make it pop", "bottom": "Designer crying in the corner"},
    {"top": "One more feature before launch", "bottom": "6 months later"},
    {"top": "Git blame shows it was me", "bottom": "Pretend I never saw that"},
]

def get_fallback_captions(template_name: str = "") -> list:
    """Return 5 random unique captions from the pool."""
    pool = FALLBACK_CAPTIONS.copy()
    random.shuffle(pool)
    return pool[:5]

def parse_json_response(text: str) -> list:
    text = text.strip()
    if "```json" in text:
        text = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL).group(1)
    elif "```" in text:
        text = re.search(r"```\s*(.*?)\s*```", text, re.DOTALL).group(1)
        
    suggestions = json.loads(text)
    return suggestions[:5]

TEMPLATE_DESCRIPTIONS = {
    "drake":                     "Drake approves one thing and rejects another (top=rejected, bottom=approved)",
    "distracted boyfriend":      "A person ignores their partner to look at someone else (left=ignored, right=temptation)",
    "expanding brain":           "Increasingly absurd/enlightened ideas from small brain to galaxy brain",
    "two buttons":               "A person sweating while choosing between two options",
    "this is fine":              "A dog sitting calmly in a room on fire, ignoring disaster",
    "epic handshake":            "Two people/things shaking hands because they share something in common",
    "gru's plan":                "A plan that seems good but the last step is the same as the problem",
    "panik kalm panik":          "Panic, then calm, then panic again at a worse realization",
    "surprised pikachu":         "Shocked/surprised reaction after an obvious outcome",
    "waiting skeleton":          "Waiting forever for something that never comes",
    "is this a pigeon":          "Confidently misidentifying something obvious",
    "ancient aliens":            "Attributing everything to a ridiculous explanation",
    "change my mind":            "Stating an opinion and daring someone to argue",
    "woman yelling at cat":      "Someone yelling/blaming, and the other party being unbothered",
    "mocking spongebob":         "Mocking someone by repeating what they said sarcastically",
    "buff doge vs cheems":       "Strong version vs weak version of the same thing",
    "always has been":           "Realizing something was always a certain way",
    "clown applying makeup":     "Progressively becoming more of a clown with each step",
    "evil kermit":               "Your inner voice tempting you to do something bad",
    "boardroom suggestion":      "A suggestion that gets ignored, then praised when someone else says it",
}

def get_template_description(template_name: str) -> str:
    key = template_name.lower().strip()
    for k, v in TEMPLATE_DESCRIPTIONS.items():
        if k in key or key in k:
            return v
    return f"A popular meme template called '{template_name}'"


def generate_prompt(template_name: str, category: str) -> str:
    description = get_template_description(template_name)
    return f"""
    You are a meme caption expert. Generate 7 funny, creative caption pairs for this meme template.

    Template: "{template_name}"
    Format: {description}
    Category/Theme: "{category}"

    Write captions that:
    1. FIT the meme format described above (top text sets up, bottom text is the punchline)
    2. Are relevant to the "{category}" theme
    3. Are funny and relatable
    4. Vary in style — some clever, some absurd, some sarcastic

    Format your response as a JSON list:
    [
      {{"top": "...", "bottom": "..."}},
      ...
    ]
    Only return the JSON. No other text.
    """

def suggest_captions(template_name: str, category: str = "general"):
    """
    Generate 3 developer-focused meme caption pairs using the new google-genai SDK.
    Uses gemini-2.0-flash for high-performance generation, with Mistral fallback.
    """
    prompt_text = generate_prompt(template_name, category)

    # 1. Try Gemini
    if gemini_api_key and gemini_client:
        try:
            response = gemini_client.models.generate_content(
                model="gemini-2.0-flash",
                contents=prompt_text,
                config={"temperature": 1.2}
            )
            return parse_json_response(response.text)
        except Exception as e:
            logger.error(f"Gemini SDK Error: {e}, falling back to Mistral...")

    # 2. Try Mistral
    if mistral_api_key and mistral_client:
        try:
            logger.info("Attempting generation with Mistral AI fallback...")
            chat_response = mistral_client.chat.complete(
                model="mistral-small-latest",
                messages=[{"role": "user", "content": prompt_text}],
                temperature=1.2,
            )
            return parse_json_response(chat_response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Mistral SDK Error: {e}, returning fallback captions.")

    # 3. Final Fallback — randomized pool so it's never the same 3
    logger.warning("All AI generation methods unavailable. Returning randomized fallbacks.")
    return get_fallback_captions(template_name)
