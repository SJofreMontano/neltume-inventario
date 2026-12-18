import json
import os
import urllib.error
import urllib.request
from pathlib import Path


def cargar_env() -> Path | None:
    """Busca y carga variables desde .env (carpeta actual o raíz del repositorio)."""
    candidatos = [
        Path.cwd() / ".env",
        Path(__file__).resolve().parent / ".env",
        Path(__file__).resolve().parent.parent / ".env",
    ]
    for archivo in candidatos:
        if archivo.exists():
            for linea in archivo.read_text(encoding="utf-8").splitlines():
                linea = linea.strip()
                if not linea or linea.startswith("#") or "=" not in linea:
                    continue
                clave, valor = linea.split("=", 1)
                os.environ.setdefault(clave.strip(), valor.strip().strip('"').strip("'"))
            return archivo
    return None


def llamar_api(token: str, metodo: str, payload: dict | None = None) -> dict:
    url = f"https://api.telegram.org/bot{token}/{metodo}"
    data = json.dumps(payload).encode("utf-8") if payload else None
    headers = {"Content-Type": "application/json"} if payload else {}
    req = urllib.request.Request(url, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detalle = e.read().decode("utf-8", errors="ignore")
        raise SystemExit(f"Error HTTP {e.code} en {metodo}: {detalle}")
    except urllib.error.URLError as e:
        raise SystemExit(f"Error de conexión en {metodo}: {e.reason}")


def main() -> None:
    env_cargado = cargar_env()
    if env_cargado:
        print(f"Usando archivo .env: {env_cargado}")

    token = os.getenv("TELEGRAM_BOT_TOKEN")
    if not token:
        raise SystemExit("Falta TELEGRAM_BOT_TOKEN en el archivo .env o variables de entorno.")

    # 1. Validar token con getMe
    me = llamar_api(token, "getMe")["result"]
    print(f"Bot conectado: {me.get('first_name')} (@{me.get('username')})\n")

    # 2. Obtener updates recientes para descubrir chat_id
    updates = llamar_api(token, "getUpdates")["result"]
    chats: dict[int, dict] = {}

    for upd in updates:
        for campo in ("channel_post", "edited_channel_post", "message", "edited_message", "my_chat_member"):
            if campo in upd and "chat" in upd[campo]:
                chat = upd[campo]["chat"]
                chats[chat["id"]] = chat

    if not chats:
        print("No se encontraron chats recientes.")
        print("Publica un mensaje en tu canal (o escribe /start en el grupo) y vuelve a ejecutar.")
        return

    print("Chats detectados:")
    for chat_id, chat in chats.items():
        titulo = chat.get("title") or chat.get("username") or chat.get("first_name")
        print(f"  - Tipo: {chat.get('type'):<10} | Nombre: {titulo} | chat_id: {chat_id}")

    # 3. (Opcional) Si ya pusiste TELEGRAM_CHANNEL_ID en .env, envía un mensaje de prueba
    channel_id = os.getenv("TELEGRAM_CHANNEL_ID")
    if channel_id:
        texto = (
            "<b>Prueba de conexión exitosa</b>\n"
            "🔴 Pack Rojo: OK\n"
            "🔵 Pack Azul: OK"
        )
        llamar_api(
            token,
            "sendMessage",
            {"chat_id": channel_id, "text": texto, "parse_mode": "HTML"},
        )
        print(f"\nMensaje de prueba enviado correctamente a {channel_id}.")
    else:
        print(
            "\nSiguiente paso: copia el chat_id de tu canal en .env como "
            "TELEGRAM_CHANNEL_ID=<id> y vuelve a ejecutar para probar el envío."
        )


if __name__ == "__main__":
    main()
