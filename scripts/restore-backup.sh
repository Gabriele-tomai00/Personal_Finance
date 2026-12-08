#!/usr/bin/env sh
# Decrypts data/finance.json.enc back into data/finance.json using data/finance.key.
# Use this to recover your data after cloning the repo onto a new/empty server:
# restore finance.key from your password manager into data/finance.key first.
set -eu
cd "$(dirname "$0")/.."

KEY_FILE="data/finance.key"
SRC="data/finance.json.enc"
DEST="data/finance.json"

if [ ! -f "$KEY_FILE" ]; then
  echo "Missing $KEY_FILE - restore it from your password manager first." >&2
  exit 1
fi

if [ ! -f "$SRC" ]; then
  echo "Missing $SRC - nothing to restore." >&2
  exit 1
fi

if [ -f "$DEST" ]; then
  echo "$DEST already exists - refusing to overwrite it. Remove or rename it first if you really want to restore." >&2
  exit 1
fi

openssl enc -d -aes-256-cbc -pbkdf2 -in "$SRC" -out "$DEST" -pass file:"$KEY_FILE"
echo "Restored $DEST."
