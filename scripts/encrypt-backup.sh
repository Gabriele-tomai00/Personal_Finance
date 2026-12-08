#!/usr/bin/env sh
# Encrypts data/finance.json into data/finance.json.enc, using data/finance.key
# (generated on first run if missing). Run this by hand, on the server, whenever
# you want to push a fresh off-site encrypted snapshot of your data to GitHub:
#
#   ./scripts/encrypt-backup.sh
#   git add data/finance.json.enc
#   git commit -m "Update encrypted data backup"
#   git push
#
# The key file is gitignored and never leaves this machine - copy it into your
# password manager. Without it, finance.json.enc cannot be decrypted.
set -eu
cd "$(dirname "$0")/.."

KEY_FILE="data/finance.key"
SRC="data/finance.json"
DEST="data/finance.json.enc"

if [ ! -f "$SRC" ]; then
  echo "No $SRC found - nothing to back up yet." >&2
  exit 1
fi

if [ ! -f "$KEY_FILE" ]; then
  echo "No key file found at $KEY_FILE - generating one now."
  echo "Back it up in your password manager now: without it this backup is unrecoverable."
  ( umask 077 && openssl rand -hex 32 > "$KEY_FILE" )
fi

openssl enc -aes-256-cbc -pbkdf2 -salt -in "$SRC" -out "$DEST" -pass file:"$KEY_FILE"
echo "Wrote $DEST."
