#!/usr/bin/env python3
"""Proof that this portal shares nothing with any other one. Every line must say 0."""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
ROOT = os.path.join(os.path.dirname(__file__), "..")
SKIP = {"node_modules", ".next", ".git"}
b = lambda *p: "".join(p)
CHECKS = {
    "old brand and exam names": b("ip", r"m\s?careers|ip", r"mat|\bii", r"m\b|jip", "mat|np", r"at\b|\bip", r"m\b"),
    "old web addresses": b("ip", r"mcareer|tcy", "online|chamoda"),
    "database addresses written in the code": r"[a-z0-9]{20}\.supabase\.(co|in)",
    "phone numbers other than CLATutor's": r"(?<![\d.])(?!8150884422|9999999999)[6-9]\d{9}(?![\d.])",
    "email addresses other than CLATutor's": r"[\w.+-]+@(?!clatutor\.com|example\.com)[\w-]+\.(com|in|org|local)\b",
    "keys written in the code": r"eyJ[\w-]{30,}|sb_secret_\w+|AIza[\w-]{30,}|\bsk-[\w-]{20,}",
}
files = [os.path.join(d, f) for d, ds, fs in os.walk(ROOT) if not (ds.__setitem__(slice(None), [x for x in ds if x not in SKIP])) for f in fs if re.search(r"\.(js|tsx|ts|json|css|html|svg|md|sql|mjs|py|example)$", f) and f != "package-lock.json" and f != "check-separate.py"]
bad = 0
for name, rx in CHECKS.items():
    hits = [(os.path.relpath(p, ROOT), i) for p in files for i, l in enumerate(open(p, errors="ignore"), 1) if re.search(rx, l, re.I) and "z-index" not in l]
    bad += len(hits); print(f"{len(hits):4}  {name}", hits[:5] or "")
print(f"{len(files)} files searched.", "ALL CLEAR" if not bad else "NOT CLEAR"); sys.exit(bool(bad))
