import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ShieldAlert, Send, ListFilter, AlertOctagon, CheckCircle2, Clock, Globe } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Report = () => {
    const [reportType, setReportType] = useState<"url" | "email">("url");
    const [suspectUrl, setSuspectUrl] = useState("");
    const [suspectEmail, setSuspectEmail] = useState("");
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [recentReports] = useState([
        { id: "REP-9182", type: "URL", target: "netflix-update-billing.com", status: "Verified Phishing", date: "10 mins ago", confidence: 99 },
        { id: "REP-9181", type: "Email", target: "helpdesk@internal-it-support.net", status: "Under Review", date: "2 hours ago", confidence: 0 },
        { id: "REP-9180", type: "URL", target: "office365-login-portal.site", status: "Verified Phishing", date: "5 hours ago", confidence: 95 },
        { id: "REP-9179", type: "URL", target: "github.com/settings", status: "Safe - False Positive", date: "1 day ago", confidence: 0 },
    ]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (reportType === "url" && !suspectUrl) return toast.error("Please provide a URL to report.");
        if (reportType === "email" && !suspectEmail) return toast.error("Please provide email content to report.");

        setIsSubmitting(true);

        // Simulate API call and AI initial ingestion
        setTimeout(() => {
            setIsSubmitting(false);
            setSuspectUrl("");
            setSuspectEmail("");
            setDescription("");
            toast.success("Threat reported successfully. Sent to the global AI engine for cross-validation.");
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="text-center mb-10">
                        <Badge variant="outline" className="mb-4 border-destructive/50 text-destructive">
                            <ShieldAlert className="w-3 h-3 mr-1" /> Global Threat Intel
                        </Badge>
                        <h1 className="text-4xl font-bold text-foreground mb-4">Report & Track Phishing</h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Help train the BlockPhish AI models. Report suspicious URLs and emails. Confirmed threats are instantly distributed to all endpoints globally.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* Report Form */}
                        <Card className="p-8 bg-card/80 backdrop-blur-sm border-border h-fit">
                            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                                <AlertOctagon className="w-6 h-6 text-warning" /> Submit a New Threat
                            </h2>

                            <Tabs value={reportType} onValueChange={(v) => setReportType(v as "url" | "email")} className="mb-6">
                                <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
                                    <TabsTrigger value="url">Malicious URL</TabsTrigger>
                                    <TabsTrigger value="email">Phishing Email / SMS</TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {reportType === "url" ? (
                                    <div>
                                        <label className="text-sm font-medium text-foreground mb-2 block">Suspicious URL</label>
                                        <Input
                                            placeholder="https://scam-domain.com/login"
                                            value={suspectUrl}
                                            onChange={(e) => setSuspectUrl(e.target.value)}
                                            className="bg-secondary/50 border-border"
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="text-sm font-medium text-foreground mb-2 block">Raw Email Content or Headers</label>
                                        <Textarea
                                            placeholder="Paste the suspicious message content or raw headers here..."
                                            rows={5}
                                            value={suspectEmail}
                                            onChange={(e) => setSuspectEmail(e.target.value)}
                                            className="bg-secondary/50 border-border"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="text-sm font-medium text-foreground mb-2 block">Context / Description (Optional)</label>
                                    <Textarea
                                        placeholder="Why do you think this is malicious? E.g., 'It asked for my password' or 'The sender email looks fake.'"
                                        rows={3}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="bg-secondary/50 border-border"
                                    />
                                </div>

                                <Button type="submit" className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground mt-4" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">Processing Threat Intelligence...</span>
                                    ) : (
                                        <span className="flex items-center gap-2"><Send className="w-4 h-4" /> Submit Report to AI Engine</span>
                                    )}
                                </Button>

                                <p className="text-xs text-muted-foreground text-center mt-4">
                                    All submissions are automatically ingested, parsed by the heuristic engine, and evaluated within milliseconds.
                                </p>
                            </form>
                        </Card>

                        {/* Global Intel Feed */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                                    <Globe className="w-5 h-5 text-primary" /> Live Intelligence Feed
                                </h2>
                                <Button variant="ghost" size="sm" className="text-muted-foreground">
                                    <ListFilter className="w-4 h-4 mr-2" /> Filter
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {recentReports.map((report) => (
                                    <Card key={report.id} className="p-4 bg-secondary/30 border border-border flex items-start flex-col sm:flex-row gap-4">
                                        {/* Status Icon */}
                                        <div className="flex-shrink-0 mt-1">
                                            {report.status === "Verified Phishing" ? (
                                                <div className="p-2 bg-destructive/10 text-destructive rounded-full">
                                                    <AlertOctagon className="w-5 h-5" />
                                                </div>
                                            ) : report.status === "Under Review" ? (
                                                <div className="p-2 bg-warning/10 text-warning rounded-full">
                                                    <Clock className="w-5 h-5" />
                                                </div>
                                            ) : (
                                                <div className="p-2 bg-success/10 text-success rounded-full">
                                                    <CheckCircle2 className="w-5 h-5" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0 w-full">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-1 gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-foreground truncate max-w-[200px] md:max-w-[300px]">
                                                        {report.target}
                                                    </span>
                                                    <Badge variant="outline" className="text-xs">
                                                        {report.type}
                                                    </Badge>
                                                </div>
                                                <span className="text-xs text-muted-foreground whitespace-nowrap">{report.date}</span>
                                            </div>

                                            <div className="flex items-center justify-between mt-3">
                                                <div className={`text-sm font-medium ${report.status === "Verified Phishing" ? "text-destructive" :
                                                        report.status === "Under Review" ? "text-warning" : "text-success"
                                                    }`}>
                                                    {report.status}
                                                </div>

                                                {/* AI Confidence Bar */}
                                                {report.confidence > 0 && (
                                                    <div className="flex items-center gap-2 w-32">
                                                        <span className="text-xs text-muted-foreground">AI Match</span>
                                                        <div className="flex-1 h-1.5 bg-background rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-destructive"
                                                                style={{ width: `${report.confidence}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-bold text-destructive">{report.confidence}%</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Report;
