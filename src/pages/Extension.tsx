import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ShieldCheck, Puzzle, RefreshCw, Globe, Activity, ShieldAlert, Cpu, Laptop, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Extension = () => {
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSynced, setLastSynced] = useState("Just now");
    const [isConnected, setIsConnected] = useState(true);

    const [settings, setSettings] = useState({
        blockMaliciousAds: true,
        scanDownloads: true,
        realTimeBrowsing: true,
        stealthMode: false
    });

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => {
            setIsSyncing(false);
            setLastSynced("Just now");
            toast.success("Extension policies synced successfully with Cloud.");
        }, 1500);
    };

    const toggleSetting = (key: keyof typeof settings) => {
        setSettings(prev => {
            const newState = { ...prev, [key]: !prev[key] };
            toast.success("Local extension setting updated.");
            return newState;
        });
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                        <div>
                            <Badge variant="outline" className="mb-3 border-primary/50 text-primary">
                                <Puzzle className="w-3 h-3 mr-1" /> Endpoint Management
                            </Badge>
                            <h1 className="text-4xl font-bold text-foreground mb-2">Browser Extension</h1>
                            <p className="text-muted-foreground">Monitor and manage your active local browser extension endpoints.</p>
                        </div>

                        {/* Status Card Snippet */}
                        <div className={`flex items-center gap-4 p-4 rounded-xl border ${isConnected ? 'bg-success/5 border-success/20' : 'bg-destructive/5 border-destructive/20'}`}>
                            <div className="relative">
                                <div className={`p-3 rounded-full ${isConnected ? 'bg-success/20' : 'bg-destructive/20'}`}>
                                    <Laptop className={`w-6 h-6 ${isConnected ? 'text-success' : 'text-destructive'}`} />
                                </div>
                                {isConnected && (
                                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-background rounded-full"></span>
                                )}
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-foreground">Status: {isConnected ? 'Active & Protecting' : 'Disconnected'}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                    Last Sync: {lastSynced}
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="icon"
                                className="ml-2"
                                onClick={handleSync}
                                disabled={isSyncing}
                            >
                                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-primary' : 'text-muted-foreground'}`} />
                            </Button>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Local Stats */}
                        <div className="space-y-6 lg:col-span-2">
                            <div className="grid sm:grid-cols-3 gap-4">
                                <Card className="p-5 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex justify-between items-start mb-4">
                                        <Globe className="w-5 h-5 text-primary" />
                                        <span className="text-2xl font-bold text-foreground">14.2k</span>
                                    </div>
                                    <div className="text-sm text-muted-foreground">URLs Scanned Locally</div>
                                </Card>
                                <Card className="p-5 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex justify-between items-start mb-4">
                                        <ShieldAlert className="w-5 h-5 text-destructive" />
                                        <span className="text-2xl font-bold text-foreground">128</span>
                                    </div>
                                    <div className="text-sm text-muted-foreground">Threats Blocked Locally</div>
                                </Card>
                                <Card className="p-5 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex justify-between items-start mb-4">
                                        <Cpu className="w-5 h-5 text-warning" />
                                        <span className="text-2xl font-bold text-foreground">1.2ms</span>
                                    </div>
                                    <div className="text-sm text-muted-foreground">Avg. Edge latency</div>
                                </Card>
                            </div>

                            {/* Local Extension Activity Log */}
                            <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-bold text-foreground">Local Interception Log</h2>
                                    <Badge variant="outline">Today</Badge>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { url: "https://secure-banking-login.update-now.com", reason: "Visual mismatch with stored Bank template.", time: "12 mins ago", action: "Blocked", risk: "high" },
                                        { url: "https://drive.google.com/viewer/document_192.pdf", reason: "Found embedded macro payload during pre-flight scan.", time: "3 hours ago", action: "File Blocked", risk: "high" },
                                        { url: "https://unknown-tracker-network.com/analytics.js", reason: "Domain blacklisted by organizational policy.", time: "5 hours ago", action: "Script Blocked", risk: "medium" },
                                    ].map((log, idx) => (
                                        <div key={idx} className="flex flex-col sm:flex-row gap-4 p-4 rounded-lg bg-secondary/30 border border-border">
                                            <div className="flex-shrink-0">
                                                {log.risk === 'high' ? (
                                                    <div className="p-2 bg-destructive/10 text-destructive rounded border border-destructive/20"><ShieldAlert className="w-4 h-4" /></div>
                                                ) : (
                                                    <div className="p-2 bg-warning/10 text-warning rounded border border-warning/20"><Activity className="w-4 h-4" /></div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <div className="text-sm font-semibold truncate pr-4">{log.url}</div>
                                                    <span className="text-xs text-muted-foreground whitespace-nowrap">{log.time}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground mb-2">{log.reason}</p>
                                                <Badge variant="outline" className={log.risk === 'high' ? 'bg-destructive/5 text-destructive border-destructive/20' : 'bg-warning/5 text-warning border-warning/20'}>
                                                    {log.action}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>

                        {/* Real-time Settings Panel */}
                        <div className="space-y-6">
                            <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                <div className="flex items-center gap-2 mb-6">
                                    <ShieldCheck className="w-5 h-5 text-primary" />
                                    <h2 className="text-xl font-bold text-foreground">Local Settings</h2>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1 pr-4">
                                            <h4 className="text-sm font-semibold text-foreground">Real-Time Browsing Protection</h4>
                                            <p className="text-xs text-muted-foreground">Scans every URL you visit in real-time before loading the DOM.</p>
                                        </div>
                                        <Switch checked={settings.realTimeBrowsing} onCheckedChange={() => toggleSetting('realTimeBrowsing')} />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1 pr-4">
                                            <h4 className="text-sm font-semibold text-foreground">Scan Downloads</h4>
                                            <p className="text-xs text-muted-foreground">Intercepts and scans incoming files for malware.</p>
                                        </div>
                                        <Switch checked={settings.scanDownloads} onCheckedChange={() => toggleSetting('scanDownloads')} />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1 pr-4">
                                            <h4 className="text-sm font-semibold text-foreground">Block Malicious Trackers & Ads</h4>
                                            <p className="text-xs text-muted-foreground">Hides malvertising campaigns on popular sites.</p>
                                        </div>
                                        <Switch checked={settings.blockMaliciousAds} onCheckedChange={() => toggleSetting('blockMaliciousAds')} />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1 pr-4">
                                            <h4 className="text-sm font-semibold text-foreground">Stealth Mode</h4>
                                            <p className="text-xs text-muted-foreground">Hide extension icon from the browser toolbar.</p>
                                        </div>
                                        <Switch checked={settings.stealthMode} onCheckedChange={() => toggleSetting('stealthMode')} />
                                    </div>
                                </div>

                                <div className="mt-8 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                                    <h4 className="text-sm font-semibold text-foreground mb-2 flex flex-row items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-primary" /> Policies Synced
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                        This extension is managed by your organization's global Block/Allow list policies configured in the Settings dashboard.
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Extension;
