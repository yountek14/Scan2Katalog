import os

OPENAI_API_KEY = os.getenv("GITHUB_TOKEN")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://models.inference.ai.azure.com")
MODEL_NAME = os.getenv("MODEL_NAME", "gpt-4o")

JAVA_BACKEND_URL = os.getenv("JAVA_BACKEND_URL", "http://localhost:8080")

MAX_MESSAGE_LENGTH = 2000
RATE_LIMIT_PER_MINUTE = 30
MAX_HISTORY = 10

EMBEDDING_MODEL = "all-MiniLM-L6-v2"
EMBEDDING_THRESHOLD = 0.68
