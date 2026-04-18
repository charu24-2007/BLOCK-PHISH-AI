import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Shield, Plus, Trash2, Globe, Bell, Lock, Server, Check, Key } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Settings = () => {
    const [allowList, setAllowList] = useState([
        "github.com",
        "paypal.com",
        "microsoft.com"
    ]);
    const [blockList, setBlockList] = useState([
        "paypal-verify-account.net",
        "microsoft-office-365.com",
        "scam-domain.com"
    ]);

    const [newAllowDomain, setNewAllowDomain] = useState("");
    const [newBlockDomain, setNewBlockDomain] = useState("");

    const [policies, setPolicies] = useState({
        strictMode: true,
        aiHeuristics: true,
        blockDownloads: false,
        autoQuarantine: true,
    });

    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        pushNotifications: false,
        weeklyReport: true,
        slackIntegration: false,
    });

    const [integrations, setIntegrations] = useState({
        openai: localStorage.getItem("openai_api_key") || "",
        extensionBackend: localStorage.getItem("extension_backend_url") || "",
        gmailClientId: localStorage.getItem("gmail_client_id") || "",
        alienVaultOtx: localStorage.getItem("alienvault_otx_key") || "",
        urlScanIo: localStorage.getItem("urlscan_api_key") || "",
    });

    const saveIntegration = (key: keyof typeof integrations, storageKey: string, label: string) => {
        const value = integrations[key].trim();
        if (!value) {
            localStorage.removeItem(storageKey);
            toast.info(`${label} key removed.`);
        } else {
            localStorage.setItem(storageKey, value);
            toast.success(`${label} key saved!`);
        }
    };

    const isConnected = (key: keyof typeof integrations) => integrations[key].trim().length > 0;

    const handleAddDomain = (listType: 'allow' | 'block') => {
        if (listType === 'allow') {
            if (!newAllowDomain.trim()) return;
            if (allowList.includes(newAllowDomain.trim())) {
                toast.error("Domain already in Allow List");
                return;
            }
            setAllowList([...allowList, newAllowDomain.trim()]);
            setNewAllowDomain("");
            toast.success("Domain added to Allow List");
        } else {
            if (!newBlockDomain.trim()) return;
            if (blockList.includes(newBlockDomain.trim())) {
                toast.error("Domain already in Block List");
                return;
            }
            setBlockList([...blockList, newBlockDomain.trim()]);
            setNewBlockDomain("");
            toast.success("Domain added to Block List");
        }
    };

    const handleRemoveDomain = (listType: 'allow' | 'block', domain: string) => {
        if (listType === 'allow') {
            setAllowList(allowList.filter(d => d !== domain));
            toast.info(`Removed ${domain} from Allow List`);
        } else {
            setBlockList(blockList.filter(d => d !== domain));
            toast.info(`Removed ${domain} from Block List`);
        }
    };

    const togglePolicy = (key: keyof typeof policies) => {
        setPolicies(prev => {
            const newState = { ...prev, [key]: !prev[key] };
            toast.success(`Policy updated successfully`);
            return newState;
        });
    };

    const toggleNotification = (key: keyof typeof notifications) => {
        setNotifications(prev => {
            const newState = { ...prev, [key]: !prev[key] };
            toast.success(`Notification preference updated`);
            return newState;
        });
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-4xl font-bold text-foreground mb-2">Security Settings & Policies</h1>
                            <p className="text-muted-foreground">Manage organizational rules, allowed domains, and integrations.</p>
                        </div>
                    </div>

                    <Tabs defaultValue="lists" className="space-y-6">
                        <TabsList className="bg-secondary grid grid-cols-4 w-full max-w-2xl">
                            <TabsTrigger value="lists" className="flex gap-2">
                                <Globe className="w-4 h-4" /> Domains
                            </TabsTrigger>
                            <TabsTrigger value="policies" className="flex gap-2">
                                <Shield className="w-4 h-4" /> Policies
                            </TabsTrigger>
                            <TabsTrigger value="notifications" className="flex gap-2">
                                <Bell className="w-4 h-4" /> Alerts
                            </TabsTrigger>
                            <TabsTrigger value="api" className="flex gap-2">
                                <Key className="w-4 h-4" /> API Integrations
                            </TabsTrigger>
                        </TabsList>

                        {/* DOMAINS (ALLOW/BLOCK LIST) */}
                        <TabsContent value="lists">
                            <div className="grid md:grid-cols-2 gap-8 animate-fade-in">
                                {/* Allow List */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 rounded-lg bg-success/10 border border-success/20">
                                            <Check className="w-5 h-5 text-success" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">Allow List</h2>
                                            <p className="text-xs text-muted-foreground">Traffic from these domains will bypass AI scans.</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 mb-6">
                                        <Input
                                            placeholder="e.g. yourcompany.com"
                                            value={newAllowDomain}
                                            onChange={(e) => setNewAllowDomain(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddDomain('allow')}
                                            className="bg-secondary/50 border-border"
                                        />
                                        <Button onClick={() => handleAddDomain('allow')} className="bg-success hover:bg-success/90 text-success-foreground">
                                            <Plus className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                        {allowList.length === 0 ? (
                                            <div className="text-center text-sm text-muted-foreground py-4">Allow list is empty.</div>
                                        ) : (
                                            allowList.map((domain, index) => (
                                                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border group hover:border-success/30 transition-all">
                                                    <span className="text-sm font-medium">{domain}</span>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleRemoveDomain('allow', domain)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </Card>

                                {/* Block List */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20">
                                            <Lock className="w-5 h-5 text-destructive" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">Block List</h2>
                                            <p className="text-xs text-muted-foreground">Traffic mapped to these domains is blocked instantly.</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 mb-6">
                                        <Input
                                            placeholder="e.g. malware.net"
                                            value={newBlockDomain}
                                            onChange={(e) => setNewBlockDomain(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddDomain('block')}
                                            className="bg-secondary/50 border-border"
                                        />
                                        <Button onClick={() => handleAddDomain('block')} variant="destructive">
                                            <Plus className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                        {blockList.length === 0 ? (
                                            <div className="text-center text-sm text-muted-foreground py-4">Block list is empty.</div>
                                        ) : (
                                            blockList.map((domain, index) => (
                                                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border group hover:border-destructive/30 transition-all">
                                                    <span className="text-sm font-medium">{domain}</span>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleRemoveDomain('block', domain)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* SECURITY POLICIES */}
                        <TabsContent value="policies">
                            <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <h2 className="text-2xl font-bold text-foreground mb-6">Engine Configuration</h2>

                                    <div className="space-y-6">
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1">
                                                <h4 className="font-semibold text-foreground flex items-center gap-2">
                                                    Strict Mode <Badge className="bg-destructive/10 text-destructive border-transparent">Recommended</Badge>
                                                </h4>
                                                <p className="text-sm text-muted-foreground">Automatically block any request flagged as Medium threat or higher without user bypass.</p>
                                            </div>
                                            <Switch
                                                checked={policies.strictMode}
                                                onCheckedChange={() => togglePolicy('strictMode')}
                                            />
                                        </div>

                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1">
                                                <h4 className="font-semibold text-foreground">Advanced AI Heuristics</h4>
                                                <p className="text-sm text-muted-foreground">Enabled Deep Learning components to predict zero-day malicious domains based on DOM structure.</p>
                                            </div>
                                            <Switch
                                                checked={policies.aiHeuristics}
                                                onCheckedChange={() => togglePolicy('aiHeuristics')}
                                            />
                                        </div>

                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1">
                                                <h4 className="font-semibold text-foreground">Block All Downloads</h4>
                                                <p className="text-sm text-muted-foreground">Stop executable (.exe, .dmg) downloads automatically from non-approved domains.</p>
                                            </div>
                                            <Switch
                                                checked={policies.blockDownloads}
                                                onCheckedChange={() => togglePolicy('blockDownloads')}
                                            />
                                        </div>

                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1">
                                                <h4 className="font-semibold text-foreground">Auto-Quarantine Emails</h4>
                                                <p className="text-sm text-muted-foreground">Move flagged phishing emails directly to the spam folder within connected Google Workspace/M365 accounts.</p>
                                            </div>
                                            <Switch
                                                checked={policies.autoQuarantine}
                                                onCheckedChange={() => togglePolicy('autoQuarantine')}
                                            />
                                        </div>
                                    </div>
                                </Card>

                                <Card className="p-6 bg-primary/5 border-primary/20 flex items-center justify-center text-center">
                                    <div>
                                        <Server className="w-16 h-16 text-primary mx-auto mb-4 opacity-80" />
                                        <h3 className="text-xl font-bold text-foreground mb-2">Cloud Synced</h3>
                                        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                                            All your organizational policies are synchronized to the local extension endpoints instantly. Every client updates its heuristics rules automatically every 24 hours.
                                        </p>
                                    </div>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* NOTIFICATIONS */}
                        <TabsContent value="notifications">
                            <Card className="max-w-3xl p-6 bg-card/80 backdrop-blur-sm border-border animate-fade-in">
                                <h2 className="text-2xl font-bold text-foreground mb-6">Alert Preferences</h2>

                                <div className="space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold text-foreground">Critical Email Alerts</h4>
                                            <p className="text-sm text-muted-foreground">Receive an instant email when a High-severity threat breaches perimeter defenses or attacks an endpoint.</p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailAlerts}
                                            onCheckedChange={() => toggleNotification('emailAlerts')}
                                        />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold text-foreground">Browser Push Notifications</h4>
                                            <p className="text-sm text-muted-foreground">Display native browser notifications when low/medium level blocked attempts are captured.</p>
                                        </div>
                                        <Switch
                                            checked={notifications.pushNotifications}
                                            onCheckedChange={() => toggleNotification('pushNotifications')}
                                        />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold text-foreground">Weekly Intelligence Report</h4>
                                            <p className="text-sm text-muted-foreground">Receive an automated summary every Monday detailing threat landscapes and blocked attacks over the week.</p>
                                        </div>
                                        <Switch
                                            checked={notifications.weeklyReport}
                                            onCheckedChange={() => toggleNotification('weeklyReport')}
                                        />
                                    </div>

                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold text-foreground flex items-center gap-2">
                                                Slack / Teams Webhook <Badge className="bg-primary/10 text-primary border-transparent">Integration</Badge>
                                            </h4>
                                            <p className="text-sm text-muted-foreground">Pipe real-time alerts directly into your organization's messaging channel of choice.</p>
                                        </div>
                                        <Switch
                                            checked={notifications.slackIntegration}
                                            onCheckedChange={() => toggleNotification('slackIntegration')}
                                        />
                                    </div>
                                </div>
                            </Card>
                        </TabsContent>

                        {/* API INTEGRATIONS */}
                        <TabsContent value="api">
                            <div className="space-y-6 animate-fade-in">
                                <p className="text-sm text-muted-foreground max-w-3xl">
                                    Connect BlockPhish to external APIs and services. All keys are stored securely in your browser's local storage and never sent to our servers.
                                </p>

                                {/* OpenAI */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                                                <Key className="w-5 h-5 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-foreground">OpenAI</h3>
                                                <p className="text-xs text-muted-foreground">Real-time AI phishing analysis engine (gpt-4o-mini)</p>
                                            </div>
                                        </div>
                                        <Badge className={isConnected('openai') ? 'bg-success/10 text-success border-success/30' : 'bg-secondary text-muted-foreground'}>
                                            {isConnected('openai') ? '● Connected' : '○ Not Connected'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                        <Input type="password" placeholder="sk-proj-..." value={integrations.openai}
                                            onChange={(e) => setIntegrations(p => ({ ...p, openai: e.target.value }))}
                                            className="bg-secondary/50 border-border font-mono" />
                                        <Button onClick={() => saveIntegration('openai', 'openai_api_key', 'OpenAI')} className="shrink-0">Save</Button>
                                    </div>
                                </Card>

                                {/* Browser Extension Backend */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-warning/10 border border-warning/20">
                                                <Server className="w-5 h-5 text-warning" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-foreground">Browser Extension ↔ Backend API</h3>
                                                <p className="text-xs text-muted-foreground">Endpoint URL to sync local extension agent with cloud policies</p>
                                            </div>
                                        </div>
                                        <Badge className={isConnected('extensionBackend') ? 'bg-success/10 text-success border-success/30' : 'bg-secondary text-muted-foreground'}>
                                            {isConnected('extensionBackend') ? '● Connected' : '○ Not Connected'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                        <Input placeholder="https://api.yourbackend.com/v1" value={integrations.extensionBackend}
                                            onChange={(e) => setIntegrations(p => ({ ...p, extensionBackend: e.target.value }))}
                                            className="bg-secondary/50 border-border font-mono" />
                                        <Button onClick={() => saveIntegration('extensionBackend', 'extension_backend_url', 'Extension Backend')} className="shrink-0">Save</Button>
                                    </div>
                                </Card>

                                {/* Gmail */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20">
                                                <Globe className="w-5 h-5 text-destructive" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-foreground">Gmail ↔ Backend</h3>
                                                <p className="text-xs text-muted-foreground">Google OAuth2 Client ID to auto-scan incoming emails and quarantine threats</p>
                                            </div>
                                        </div>
                                        <Badge className={isConnected('gmailClientId') ? 'bg-success/10 text-success border-success/30' : 'bg-secondary text-muted-foreground'}>
                                            {isConnected('gmailClientId') ? '● Connected' : '○ Not Connected'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                        <Input placeholder="123456789-abc.apps.googleusercontent.com" value={integrations.gmailClientId}
                                            onChange={(e) => setIntegrations(p => ({ ...p, gmailClientId: e.target.value }))}
                                            className="bg-secondary/50 border-border font-mono" />
                                        <Button onClick={() => saveIntegration('gmailClientId', 'gmail_client_id', 'Gmail OAuth')} className="shrink-0">Save</Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-3">📌 Get your Client ID from <span className="text-primary underline cursor-pointer" onClick={() => window.open('https://console.cloud.google.com/apis/credentials', '_blank')}>Google Cloud Console → Credentials</span></p>
                                </Card>

                                {/* AlienVault OTX */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                                                <Shield className="w-5 h-5 text-orange-500" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-foreground">AlienVault OTX <Badge className="ml-2 bg-primary/10 text-primary border-transparent text-xs">Threat Intel</Badge></h3>
                                                <p className="text-xs text-muted-foreground">Cross-reference URLs and IPs against the global Open Threat Exchange database</p>
                                            </div>
                                        </div>
                                        <Badge className={isConnected('alienVaultOtx') ? 'bg-success/10 text-success border-success/30' : 'bg-secondary text-muted-foreground'}>
                                            {isConnected('alienVaultOtx') ? '● Connected' : '○ Not Connected'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                        <Input type="password" placeholder="Your OTX API Key" value={integrations.alienVaultOtx}
                                            onChange={(e) => setIntegrations(p => ({ ...p, alienVaultOtx: e.target.value }))}
                                            className="bg-secondary/50 border-border font-mono" />
                                        <Button onClick={() => saveIntegration('alienVaultOtx', 'alienvault_otx_key', 'AlienVault OTX')} className="shrink-0">Save</Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-3">📌 Free key at <span className="text-primary underline cursor-pointer" onClick={() => window.open('https://otx.alienvault.com/api', '_blank')}>otx.alienvault.com/api</span></p>
                                </Card>

                                {/* URLScan.io */}
                                <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                                <Lock className="w-5 h-5 text-purple-500" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-foreground">URLScan.io <Badge className="ml-2 bg-primary/10 text-primary border-transparent text-xs">Sandbox</Badge></h3>
                                                <p className="text-xs text-muted-foreground">Submit URLs to an automated sandbox for deep DOM screenshot and script analysis</p>
                                            </div>
                                        </div>
                                        <Badge className={isConnected('urlScanIo') ? 'bg-success/10 text-success border-success/30' : 'bg-secondary text-muted-foreground'}>
                                            {isConnected('urlScanIo') ? '● Connected' : '○ Not Connected'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                        <Input type="password" placeholder="Your URLScan.io API Key" value={integrations.urlScanIo}
                                            onChange={(e) => setIntegrations(p => ({ ...p, urlScanIo: e.target.value }))}
                                            className="bg-secondary/50 border-border font-mono" />
                                        <Button onClick={() => saveIntegration('urlScanIo', 'urlscan_api_key', 'URLScan.io')} className="shrink-0">Save</Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-3">📌 Free key at <span className="text-primary underline cursor-pointer" onClick={() => window.open('https://urlscan.io/user/profile/', '_blank')}>urlscan.io/user/profile</span></p>
                                </Card>

                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Settings;
