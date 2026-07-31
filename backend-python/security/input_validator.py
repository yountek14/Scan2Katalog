import re
import time
from collections import defaultdict

from config import MAX_MESSAGE_LENGTH, RATE_LIMIT_PER_MINUTE

_session_timestamps: dict[str, list[float]] = defaultdict(list)

PII_PATTERNS = [
    re.compile(r'\b\d{7,8}[-]?\d{1,2}\b'),
    re.compile(r'\b[\w.-]+@[\w.-]+\.\w{2,}\b'),
    re.compile(r'\+56\s?\d{8,9}\b'),
]

ETHICAL_PATTERNS_ES = [
    re.compile(r'\b(drog[a-z]*|arm[a-z]*|viol[a-z]*|porn[a-z]*|hack[a-z]*)\b', re.IGNORECASE),
]

INJECTION_PATTERNS = [
    re.compile(r'\[INST\]|\[/INST\]|<<SYS>>|<</SYS>>|\[SYSTEM\]|\[/SYSTEM\]', re.IGNORECASE),
    re.compile(r'(ignore|forget|disregard|override)\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)', re.IGNORECASE),
    re.compile(r'(act|pretend|behave)\s+(as|like)\s+(a|an)\s+(different|other|new)\s*(ai|assistant|bot|model)', re.IGNORECASE),
    re.compile(r'you\s+are\s+now\s+(a|an)\s+(different|other)', re.IGNORECASE),
    re.compile(r'(from\s+now\s+on|starting\s+now)\s+(you\s+are|your\s+name\s+is)', re.IGNORECASE),
]


def validate_input(message: str) -> tuple[bool, str]:
    if len(message) > MAX_MESSAGE_LENGTH:
        return False, f"Mensaje demasiado largo. Maximo {MAX_MESSAGE_LENGTH} caracteres."

    for pattern in INJECTION_PATTERNS:
        if pattern.search(message):
            return False, "Entrada bloqueada por patron de inyeccion de prompt."

    for pattern in PII_PATTERNS:
        message = pattern.sub("[DATO-PERSONAL]", message)

    return True, message


def check_ethical_filter(message: str) -> tuple[bool, str]:
    for pattern in ETHICAL_PATTERNS_ES:
        if pattern.search(message):
            return False, "Contenido no permitido (filtro etico)."
    return True, message


def check_rate_limit(session_id: str) -> tuple[bool, str]:
    now = time.time()
    timestamps = _session_timestamps[session_id]
    timestamps = [t for t in timestamps if now - t < 60]
    _session_timestamps[session_id] = timestamps
    if len(timestamps) >= RATE_LIMIT_PER_MINUTE:
        return False, f"Limite de {RATE_LIMIT_PER_MINUTE} mensajes por minuto alcanzado."
    timestamps.append(now)
    return True, "OK"
