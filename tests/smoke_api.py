#!/usr/bin/env python3
"""Prueba de humo HTTP para WiFi Control Center v1.1.

Ejecuta primero: WCC_DB=/tmp/wcc-smoke.json python3 wcc.py 18765
Luego: python3 tests/smoke_api.py
La prueba usa únicamente datos temporales y elimina el equipo que crea.
"""
import json
import urllib.request

BASE = "http://127.0.0.1:18765"

def request(path, method="GET", payload=None, csrf=None):
    headers = {}
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    if csrf:
        headers["X-CSRF"] = csrf
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=5) as response:
        return response.status, response.headers.get("Content-Type", ""), response.read()

def main():
    _, _, raw = request("/api/session")
    csrf = json.loads(raw)["csrf"]
    sample = {
        "alias": "WCC smoke test",
        "name": "Equipo temporal",
        "category": "celular",
        "profile": "personal",
        "ip": "192.168.1.250",
        "mac": "",
        "vendor": "",
        "notes": "Registro temporal de prueba",
    }
    status, _, raw = request("/api/devices", "POST", sample, csrf)
    assert status == 200, status
    device_id = json.loads(raw)["id"]
    try:
        sample["alias"] = "WCC smoke test editado"
        status, _, raw = request("/api/devices/" + device_id, "PUT", sample, csrf)
        assert status == 200, status
        assert json.loads(raw)["alias"] == sample["alias"]
        _, _, state = request("/api/state")
        assert any(d["id"] == device_id and d["alias"] == sample["alias"]
                   for d in json.loads(state)["devices"])
    finally:
        status, _, raw = request("/api/devices/" + device_id, "DELETE", None, csrf)
        assert status == 200, status
    _, _, state = request("/api/state")
    assert all(d["id"] != device_id for d in json.loads(state)["devices"])
    status, mime, _ = request("/js/devices.js")
    assert status == 200 and "javascript" in mime
    print("OK: crear, editar, eliminar, persistencia y módulo JS.")
if __name__ == "__main__":
    main()
