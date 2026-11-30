import os

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "sistem_inventaris",
}

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ENV_PATH = os.path.join(_BASE_DIR, ".env")

def _read_env_file():
    values = {}
    if not os.path.exists(_ENV_PATH):
        return values

    file = open(_ENV_PATH, "r", encoding="utf-8")
    try:
        for raw_line in file:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip().strip('"').strip("'")
    finally:
        file.close()

    return values

def get_ai_config():
    env_values = _read_env_file()
    return {
        "base_url": os.environ.get("AI_BASE_URL")
        or env_values.get("AI_BASE_URL")
        or "",
        "model": os.environ.get("AI_MODEL")
        or env_values.get("AI_MODEL")
        or "",
        "api_key": os.environ.get("AI_API_KEY")
        or env_values.get("AI_API_KEY")
        or "",
    }
