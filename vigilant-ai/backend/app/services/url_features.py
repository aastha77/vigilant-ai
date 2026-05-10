"""
URL feature vector (30+ features) for Random Forest phishing classification.
"""
from __future__ import annotations

import re
import math
from urllib.parse import urlparse


SENSITIVE_KEYWORDS = (
    "login",
    "verify",
    "account",
    "secure",
    "update",
    "confirm",
    "password",
    "banking",
    "support",
    "customer",
)
SUSPICIOUS_TLDS = (".xyz", ".top", ".info", ".tk", ".ml", ".ga", ".cf", ".gq", ".cc", ".click")
SPOOF_BRANDS = ("g00gle", "faceboook", "paypa1", "arnazon", "micr0soft", "app1e")


def _entropy(s: str) -> float:
    if not s:
        return 0.0
    freq = {}
    for c in s:
        freq[c] = freq.get(c, 0) + 1
    n = len(s)
    return -sum((c / n) * math.log2(c / n) for c in freq.values())


def extract_url_features(raw_url: str) -> tuple[list[float], dict[str, float]]:
    """Returns sklearn-style feature list + named preview for API."""
    raw = raw_url.strip().lower()
    if not raw.startswith(("http://", "https://")):
        raw = "http://" + raw

    parsed = urlparse(raw)
    host = parsed.netloc or ""
    path = parsed.path or ""
    query = parsed.query or ""

    hostname = host.split(":")[0]

    labels = [x for x in hostname.split(".") if x]

    feat: dict[str, float] = {}

    feat["url_length"] = float(len(raw_url))
    feat["hostname_length"] = float(len(hostname))
    feat["path_length"] = float(len(path))
    feat["query_length"] = float(len(query))
    feat["dot_count_host"] = float(hostname.count("."))
    feat["dash_count"] = float(raw.count("-"))
    feat["at_count"] = float(raw.count("@"))
    feat["digit_ratio_host"] = (
        sum(c.isdigit() for c in hostname) / max(len(hostname), 1)
    )
    feat["underscore_count"] = float(raw.count("_"))
    feat["slash_count_path"] = float(path.count("/"))
    feat["question_mark"] = float(raw.count("?"))
    feat["equals_sign"] = float(raw.count("="))
    feat["percent_sign"] = float(raw.count("%"))
    feat["has_https"] = 1.0 if raw.startswith("https://") else 0.0
    feat["port_present"] = 1.0 if ":" in hostname and re.search(r":\d+$", host) else 0.0

    ip_pattern = re.compile(
        r"^(\d{1,3}\.){3}\d{1,3}$|^([0-9a-f:]+)$",
        re.I,
    )
    feat["is_ip_host"] = 1.0 if ip_pattern.match(hostname) else 0.0

    feat["punycode_present"] = 1.0 if "xn--" in hostname else 0.0
    feat["subdomain_count"] = float(max(0, len(labels) - 2))

    longest = max([len(x) for x in labels], default=0)
    feat["longest_label_length"] = float(longest)

    feat["hostname_entropy"] = _entropy(hostname)

    suspicious_kw = sum(1 for k in SENSITIVE_KEYWORDS if k in raw)
    feat["sensitive_keyword_hits"] = float(min(suspicious_kw, 10))

    tld = "." + labels[-1] if labels else ""
    feat["suspicious_tld"] = 1.0 if any(tld.endswith(ext) for ext in SUSPICIOUS_TLDS) else 0.0

    spoof_hit = sum(1 for p in SPOOF_BRANDS if p in hostname.replace(".", ""))
    feat["brand_spoof_hint"] = float(min(spoof_hit, 5))

    feat["double_slash_outside_scheme"] = (
        1.0 if raw.replace("https://", "").replace("http://", "").count("//") > 0 else 0.0
    )

    feat["first_label_digit_start"] = (
        1.0 if labels and labels[0] and labels[0][0].isdigit() else 0.0
    )

    # Padding / extras to reach 32 dimensions consistently
    feat["path_depth"] = float(path.strip("/").count("/"))
    feat["total_fragments"] = float(len(labels))
    feat["ratio_digits_full"] = (
        sum(c.isdigit() for c in raw) / max(len(raw), 1)
    )
    feat["non_ascii_ratio_host"] = (
        sum(ord(c) > 127 for c in hostname) / max(len(hostname), 1)
    )
    feat["shortened_hint"] = (
        1.0 if any(x in raw for x in ("bit.ly", "tinyurl", "goo.gl", "t.co")) else 0.0
    )

    # Ordered vector keys for sklearn (must stay stable)
    keys_order = [
        "url_length",
        "hostname_length",
        "path_length",
        "query_length",
        "dot_count_host",
        "dash_count",
        "at_count",
        "digit_ratio_host",
        "underscore_count",
        "slash_count_path",
        "question_mark",
        "equals_sign",
        "percent_sign",
        "has_https",
        "port_present",
        "is_ip_host",
        "punycode_present",
        "subdomain_count",
        "longest_label_length",
        "hostname_entropy",
        "sensitive_keyword_hits",
        "suspicious_tld",
        "brand_spoof_hint",
        "double_slash_outside_scheme",
        "first_label_digit_start",
        "path_depth",
        "total_fragments",
        "ratio_digits_full",
        "non_ascii_ratio_host",
        "shortened_hint",
    ]

    vec = [feat[k] for k in keys_order]

    # Named preview (subset for UI)
    preview = {
        k: round(v, 4) if isinstance(v, float) else v
        for k, v in list(feat.items())[:12]
    }

    return vec, preview
