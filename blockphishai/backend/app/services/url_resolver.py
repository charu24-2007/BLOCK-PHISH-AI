import httpx
import re
import math
from typing import List, Dict, Any

async def resolve_url(url: str, follow_redirects: bool = True) -> Dict[str, Any]:
    redirect_chain = [url]
    current_url = url
    max_hops = 10
    
    features = extract_url_features(url)
    
    if follow_redirects:
        async with httpx.AsyncClient(timeout=10.0) as client:
            for _ in range(max_hops):
                try:
                    response = await client.head(current_url, follow_redirects=False)
                    if response.status_code in (301, 302, 303, 307, 308):
                        location = response.headers.get("location")
                        if not location:
                            break
                        # Handle relative redirects
                        if location.startswith("/"):
                            from urllib.parse import urljoin
                            location = urljoin(current_url, location)
                        
                        if location in redirect_chain: # Loop detect
                            break
                        
                        redirect_chain.append(location)
                        current_url = location
                    else:
                        break
                except Exception:
                    break
                    
    # Re-extract features for final landing URL
    final_features = extract_url_features(current_url)
    # Merge or keep both as needed
    
    return {
        "final_url": current_url,
        "redirect_chain": redirect_chain,
        "features": final_features
    }

def extract_url_features(url: str) -> Dict[str, Any]:
    features = {}
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        domain = parsed.netloc
        path = parsed.path
        
        features["length"] = len(url)
        features["dot_count"] = domain.count(".")
        features["subdomain_count"] = max(0, domain.count(".") - 1)
        features["digit_count"] = sum(c.isdigit() for c in url)
        features["entropy"] = calculate_entropy(domain)
        features["has_ip"] = 1 if re.match(r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", domain) else 0
        features["is_https"] = 1 if parsed.scheme == "https" else 0
        
        # Homoglyph detection (simplified)
        features["has_unicode"] = 1 if any(ord(c) > 127 for c in domain) else 0
        
        # Brand names in subdomains (example)
        brands = ["paypal", "apple", "google", "microsoft", "amazon", "netflix"]
        features["brand_in_subdomain"] = 1 if any(brand in domain.split('.')[:-2] for brand in brands) else 0
        
    except Exception:
        pass
    return features

def calculate_entropy(text: str) -> float:
    if not text:
        return 0.0
    probs = [text.count(c) / len(text) for c in set(text)]
    return -sum(p * math.log2(p) for p in probs)
