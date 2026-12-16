#!/bin/sh
# Applies the patches in this folder to the upstream checkout in mage/. Safe to run again: applied patches are skipped.
set -e
cd "$(dirname "$0")/../mage"
for p in ../patches/*.patch; do
  if git apply --reverse --check "$p" 2>/dev/null; then
    echo "already applied: $p"
  else
    git apply "$p"
    echo "applied: $p"
  fi
done
python3 ../patches/cards.py
