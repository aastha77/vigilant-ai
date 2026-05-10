"""Train Random Forest on synthetic phishing vs benign URL samples."""
from __future__ import annotations

import pickle
from pathlib import Path

import numpy as np
from sklearn.ensemble import RandomForestClassifier

from app.services.url_features import extract_url_features

SYNTH_PHISHING = [
    "http://paypa1-secure.xyz/login/verify",
    "https://www.faceboook.com-login.info/account",
    "http://g00gle-security.top/signin",
    "http://apple-id-verify.ga/support",
    "https://micr0soft-update.ml/outlook",
    "http://tinyurl.com/phish-example.xyz/payment",
    "https://account-verify.info/login?session=expired",
    "http://192.168.1.1.paypa1.com.evil.xyz/",
]
SYNTH_BENIGN = [
    "https://www.google.com/",
    "https://github.com/microsoft/vscode",
    "https://developer.mozilla.org/",
    "https://cloudflare.com/",
    "https://www.wikipedia.org/wiki/Main_Page",
    "https://nytimes.com/",
    "https://bbc.co.uk/news",
    "https://shop.example.com/products?id=1",
]

_MODEL: RandomForestClassifier | None = None
_MODEL_PATH = Path(__file__).resolve().parent.parent.parent / "artifacts" / "phishing_rf.pkl"


def _build_training_matrix():
    X = []
    y = []
    for url in SYNTH_PHISHING:
        vec, _ = extract_url_features(url)
        X.append(vec)
        y.append(1)
    for url in SYNTH_BENIGN:
        vec, _ = extract_url_features(url)
        X.append(vec)
        y.append(0)
    # augment with noisy variants
    rng = np.random.default_rng(42)
    for _ in range(40):
        base = SYNTH_PHISHING[rng.integers(0, len(SYNTH_PHISHING))]
        noise = base + ("-" + "".join(rng.choice(list("abcdef0123456789"), size=6).tolist()))
        vec, _ = extract_url_features(noise)
        X.append(vec)
        y.append(1)
    for _ in range(40):
        base = SYNTH_BENIGN[rng.integers(0, len(SYNTH_BENIGN))]
        vec, _ = extract_url_features(base)
        X.append(vec)
        y.append(0)
    return np.asarray(X, dtype=np.float64), np.asarray(y, dtype=np.int64)


def get_phishing_model() -> RandomForestClassifier:
    global _MODEL
    if _MODEL is not None:
        return _MODEL

    _MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    if _MODEL_PATH.exists():
        with open(_MODEL_PATH, "rb") as f:
            _MODEL = pickle.load(f)
        return _MODEL

    X, y = _build_training_matrix()
    clf = RandomForestClassifier(
        n_estimators=120,
        max_depth=12,
        random_state=42,
        class_weight="balanced",
    )
    clf.fit(X, y)

    with open(_MODEL_PATH, "wb") as f:
        pickle.dump(clf, f)

    _MODEL = clf
    return _MODEL


def predict_phishing(url: str) -> tuple[int, float, dict]:
    """Returns risk_score 0-100, phishing probability, preview."""
    vec, preview = extract_url_features(url)
    clf = get_phishing_model()
    proba = clf.predict_proba([vec])[0]
    # class order [benign, phishing] sklearn assumes sorted labels 0,1
    p_phish = float(proba[1]) if len(proba) > 1 else float(proba[0])
    risk_score = int(round(p_phish * 100))
    return risk_score, p_phish, preview
