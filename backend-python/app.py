import os
from flask import Flask, request, jsonify, send_from_directory
from agent.scanbot import chat
from security.input_validator import validate_input, check_ethical_filter, check_rate_limit

app = Flask(__name__, static_folder=None)

REACT_BUILD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "dist")
sessions: dict[str, list[dict]] = {}

# ------- Servir React build (produccion) -------
@app.route("/")
def serve_index():
    return send_from_directory(REACT_BUILD, "index.html")

@app.route("/<path:filename>")
def serve_react(filename: str):
    if filename.startswith("api/"):
        return jsonify({"error": "Not found"}), 404
    filepath = os.path.join(REACT_BUILD, filename)
    if os.path.isfile(filepath):
        return send_from_directory(REACT_BUILD, filename)
    return send_from_directory(REACT_BUILD, "index.html")

# ------- API: Chat con ScanBot -------
@app.route("/api/chat", methods=["POST"])
def chat_endpoint():
    data = request.get_json()
    if not data or "message" not in data:
        return jsonify({"error": "Falta 'message' en el body"}), 400

    message = data["message"].strip()
    session_id = data.get("session_id", "default")

    ok, msg = check_rate_limit(session_id)
    if not ok:
        return jsonify({"error": msg}), 429

    ok, msg = validate_input(message)
    if not ok:
        return jsonify({"error": msg}), 400

    ok, msg = check_ethical_filter(msg)
    if not ok:
        return jsonify({"error": msg}), 400

    history = sessions.get(session_id, [])
    try:
        response = chat(history, message)
    except Exception as e:
        response = f"Error interno: {e}"

    history.append({"role": "user", "content": message})
    history.append({"role": "assistant", "content": response})
    if len(history) > 30:
        history = history[-30:]
    sessions[session_id] = history
    return jsonify({"response": response})

# ------- API: OCR -------
@app.route("/api/ocr/escanear", methods=["POST"])
def ocr_endpoint():
    if "image" not in request.files:
        return jsonify({"error": "No se envio imagen"}), 400

    file = request.files["image"]
    import tempfile, os

    with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tmp:
        file.save(tmp.name)
        tmp_path = tmp.name

    try:
        import pytesseract
        from PIL import Image
        import re

        img = Image.open(tmp_path)
        texto = pytesseract.image_to_string(img, lang="spa")

        codigos = re.findall(r"\b\d{4,6}\b", texto)
        codigos = list(dict.fromkeys(codigos))

        os.unlink(tmp_path)
        return jsonify({"texto": texto, "codigos": codigos})
    except Exception as e:
        os.unlink(tmp_path)
        return jsonify({"error": f"OCR fallo: {e}. Instala Tesseract."}), 500

# ------- Health check -------
@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


# ------- Proxy al backend Java -------
import httpx

JAVA_URL = os.getenv("JAVA_BACKEND_URL", "http://localhost:8080")

@app.route("/api/productos", methods=["GET"])
@app.route("/api/productos/<path:subpath>", methods=["GET"])
def proxy_productos(subpath: str = ""):
    path = f"/api/productos{f'/{subpath}' if subpath else ''}"
    return _proxy_java("GET", path, request.args)

@app.route("/api/clientes", methods=["GET", "POST"])
@app.route("/api/clientes/<path:subpath>", methods=["GET", "POST"])
def proxy_clientes(subpath: str = ""):
    path = f"/api/clientes{f'/{subpath}' if subpath else ''}"
    return _proxy_java(request.method, path, request.args, request.get_json(silent=True))

@app.route("/api/carritos", methods=["GET"])
@app.route("/api/carritos/<path:subpath>", methods=["GET", "POST", "DELETE"])
def proxy_carritos(subpath: str = ""):
    path = f"/api/carritos{f'/{subpath}' if subpath else ''}"
    return _proxy_java(request.method, path, request.args, request.get_json(silent=True))

@app.route("/api/pedidos", methods=["GET", "POST"])
@app.route("/api/pedidos/<path:subpath>", methods=["GET", "PUT"])
def proxy_pedidos(subpath: str = ""):
    path = f"/api/pedidos{f'/{subpath}' if subpath else ''}"
    return _proxy_java(request.method, path, request.args, request.get_json(silent=True))


def _proxy_java(method: str, path: str, params: dict = None, body: dict = None):
    url = f"{JAVA_URL}{path}"
    try:
        r = httpx.request(method, url, params=params, json=body, timeout=5)
        return r.content, r.status_code, {"Content-Type": "application/json"}
    except Exception:
        return jsonify({"error": "Backend Java no disponible en " + JAVA_URL}), 503


if __name__ == "__main__":
    print(f"React build: {'ENCONTRADO' if os.path.isdir(REACT_BUILD) else 'NO ENCONTRADO'} en {REACT_BUILD}")
    print("Servidor en http://localhost:5000")
    app.run(host="0.0.0.0", port=5000, debug=False)
