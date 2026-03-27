#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

VICTIM_BACKEND_DIR="$ROOT_DIR/victim-site/backend"
VICTIM_FRONTEND_DIR="$ROOT_DIR/victim-site/frontend"
ATTACKER_SERVER_DIR="$ROOT_DIR/attacker-site/server"

PIDS=()

cleanup() {
  echo
  echo "[*] Dang dung tat ca services..."
  for pid in "${PIDS[@]:-}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait || true
  echo "[+] Da dung xong."
}

trap cleanup EXIT INT TERM

require_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "[!] Thieu lenh: $cmd"
    exit 1
  fi
}

require_cmd python3
require_cmd uvicorn
require_cmd npm

echo "[*] Khoi dong Victim Backend (port 8000)..."
(
  cd "$VICTIM_BACKEND_DIR"
  uvicorn main:app --host 0.0.0.0 --port 8000
) &
PIDS+=("$!")

echo "[*] Khoi dong Attacker Backend (port 4444)..."
(
  cd "$ATTACKER_SERVER_DIR"
  uvicorn main:app --host 0.0.0.0 --port 4444
) &
PIDS+=("$!")

echo "[*] Khoi dong Victim Frontend (port 3010)..."
(
  cd "$VICTIM_FRONTEND_DIR"
  export PORT=3010
  npm start
) &
PIDS+=("$!")

echo "[+] Da khoi dong xong lab."
echo "    - Victim frontend: http://localhost:3010"
echo "    - Victim backend : http://localhost:8000"
echo "    - Attacker server: http://localhost:4444"
echo
echo "[*] Nhan Ctrl+C de dung tat ca."

wait
