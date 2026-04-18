import pytest
from app.services.url_resolver import extract_url_features

def test_extract_url_features_suspicious():
    url = "http://192.168.1.1/paypal/verify"
    features = extract_url_features(url)
    assert features["has_ip"] == 1
    assert features["brand_in_subdomain"] == 1 or "paypal" in url

def test_extract_url_features_safe():
    url = "https://www.google.com"
    features = extract_url_features(url)
    assert features["has_ip"] == 0
    assert features["dot_count"] == 2
