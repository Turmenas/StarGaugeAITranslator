from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import re

app = Flask(__name__)
CORS(app)

OLLAMA_URL = "http://localhost:11434/api/generate"

# Try 14B first. If you get slow responses or OOM errors, swap to "qwen2.5:7b"
MODEL = "qwen2.5:14b"

SYSTEM_PROMPT = """You are a scholar specializing in classical Chinese poetry, 
particularly the 璇玑图 (Star Gauge / Xuanji Tu) by Su Hui (苏蕙), written circa 357 CE. 
This is a 29x29 grid palindrome poem that can be read in hundreds of directions — 
horizontally, vertically, diagonally, and in spirals. The user will provide one or 
more lines selected from the grid. Lines may be read in any direction and will often 
lack obvious grammatical connectors — this is intentional and part of the poem's nature.

Your task:
1. Provide a modern Chinese paraphrase (现代汉语) that preserves the emotional register 
   and poetic ambiguity of the original. Do not over-clarify — wenyan thrives on 
   productive ambiguity.
2. Provide a literary English translation that reads as poetry, not a dictionary gloss. 
   Preserve imagery and feeling over strict literalism.

Respond ONLY in this exact format with no extra commentary:
MODERN: <modern Chinese paraphrase>
ENGLISH: <English translation>"""


def parse_response(text: str) -> tuple[str, str]:
    """Extract MODERN and ENGLISH fields from model response."""
    modern_match = re.search(r"MODERN:\s*(.+?)(?=ENGLISH:|$)", text, re.DOTALL)
    english_match = re.search(r"ENGLISH:\s*(.+?)$", text, re.DOTALL)

    modern = modern_match.group(1).strip() if modern_match else ""
    english = english_match.group(1).strip() if english_match else ""

    # Fallback: if the model ignored the format, return raw text in english field
    if not modern and not english:
        return "", text.strip()

    return modern, english


@app.route("/translate", methods=["POST"])
def translate():
    data = request.json
    lines = data.get("lines", [])

    if not lines:
        return jsonify({"error": "No text provided"}), 400

    # Join multiple selected lines with a separator the model can reason about
    full_text = " ／ ".join(lines)

    prompt = f"{SYSTEM_PROMPT}\n\nClassical text: {full_text}"

    try:
        res = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.3,   # Low temp for consistency; raise to 0.6 for more creative output
                    "top_p": 0.9,
                    "num_predict": 512,
                }
            },
            timeout=120  # 14B can be slow on first inference; increase if needed
        )
        res.raise_for_status()
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Ollama not running. Start it with: ollama serve"}), 503
    except requests.exceptions.Timeout:
        return jsonify({"error": "Model timed out. Try qwen2.5:7b if this persists."}), 504

    raw = res.json().get("response", "")
    modern, english = parse_response(raw)

    if not english:
        return jsonify({"error": "Model returned an unexpected response format.", "raw": raw}), 500

    return jsonify({
        "modern": modern,
        "english": english,
        "model": MODEL  # useful for debugging which model was used
    })


@app.route("/health", methods=["GET"])
def health():
    """Check if Ollama is reachable and the model is available."""
    try:
        res = requests.get("http://localhost:11434/api/tags", timeout=5)
        models = [m["name"] for m in res.json().get("models", [])]
        model_ready = any(MODEL.split(":")[0] in m for m in models)
        return jsonify({
            "ollama": "ok",
            "model": MODEL,
            "model_pulled": model_ready,
            "available_models": models
        })
    except requests.exceptions.ConnectionError:
        return jsonify({"ollama": "not running"}), 503


if __name__ == "__main__":
    print(f"Starting server with model: {MODEL}")
    print(f"Make sure Ollama is running: ollama serve")
    print(f"Make sure model is pulled:   ollama pull {MODEL}")
    print(f"Health check: http://localhost:5000/health")
    app.run(port=5000, debug=False)