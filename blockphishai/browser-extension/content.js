const API_ENDPOINT = "http://localhost:8000/api/scan/url";

async function scanLinks() {
    const links = Array.from(document.querySelectorAll('a')).slice(0, 20); // Limit to 20 for performance

    for (const link of links) {
        if (!link.href || link.href.startsWith('#') || link.href.startsWith('javascript:')) continue;

        try {
            const response = await fetch(API_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: link.href, follow_redirects: false })
            });

            if (response.ok) {
                const result = await response.json();
                if (result.verdict === "phishing") {
                    link.style.border = "2px solid red";
                    link.title = "⚠️ WARNING: BlockPhishAI identified this link as Phishing!";
                } else if (result.verdict === "suspicious") {
                    link.style.border = "2px solid orange";
                    link.title = "⚠️ CAUTION: BlockPhishAI identified this link as Suspicious.";
                }
            }
        } catch (e) { }
    }
}

// Run scan on load
window.addEventListener('load', scanLinks);
