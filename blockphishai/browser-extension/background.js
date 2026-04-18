const API_ENDPOINT = "http://localhost:8000/api/scan/url";

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
    if (details.frameId !== 0) return; // Only top-level frame

    const url = details.url;
    if (url.startsWith("chrome://") || url.startsWith("about:")) return;

    try {
        const response = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: url, follow_redirects: true })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.verdict === "phishing") {
                // Phishing detected, cancel navigation and show block page
                chrome.tabs.update(details.tabId, {
                    url: "chrome-extension://" + chrome.runtime.id + "/popup/blocked.html?url=" + encodeURIComponent(url)
                });

                chrome.notifications.create({
                    type: "basic",
                    iconUrl: "icons/icon128.png",
                    title: "Phishing Blocked!",
                    message: `BlockPhishAI prevented a visit to ${url} which was identified as a threat.`
                });
            }
        }
    } catch (error) {
        console.error("BlockPhishAI Scan Failed:", error);
    }
});
