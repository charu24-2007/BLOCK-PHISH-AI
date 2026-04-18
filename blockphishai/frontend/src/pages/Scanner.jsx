import React, { useState } from 'react';
import { scanUrl, scanEmail, scanSms } from '../api/blockphish';
import { Shield, Search, Mail, MessageSquare, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';

const Scanner = () => {
    const [activeTab, setActiveTab] = useState('url');
    const [input, setInput] = useState('');
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleScan = async () => {
        setLoading(true);
        setResult(null);
        try {
            let resp;
            if (activeTab === 'url') resp = await scanUrl(input);
            else if (activeTab === 'email') resp = await scanEmail(emailSubject, emailBody, 'manual-scan@user.com');
            else if (activeTab === 'sms') resp = await scanSms(input, '+1000000000');

            setResult(resp.data);
        } catch (err) {
            console.error(err);
            alert("Scan failed. Ensure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-8 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold">Deep Scan Engine</h1>
                <p className="text-muted-foreground text-lg">Cross-reference indicators with Triple-AI + Threat Intel</p>
            </div>

            <div className="glass rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex bg-white/5 p-2">
                    {[
                        { id: 'url', label: 'URL Scanner', icon: Search },
                        { id: 'email', label: 'Email Analysis', icon: Mail },
                        { id: 'sms', label: 'SMS / SMishing', icon: MessageSquare },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setResult(null); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${activeTab === tab.id ? 'bg-primary text-white shadow-lg' : 'hover:bg-white/5 text-muted-foreground'
                                }`}
                        >
                            <tab.icon className="w-5 h-5" />
                            <span className="font-semibold">{tab.label}</span>
                        </button>
                    ))}
                </div>

                <div className="p-8 space-y-6">
                    {activeTab === 'email' ? (
                        <div className="space-y-4">
                            <input
                                className="w-full bg-secondary p-4 rounded-xl border border-white/10 focus:border-primary outline-none transition-all"
                                placeholder="Subject Line"
                                value={emailSubject}
                                onChange={(e) => setEmailSubject(e.target.value)}
                            />
                            <textarea
                                className="w-full bg-secondary p-4 rounded-xl border border-white/10 focus:border-primary outline-none transition-all h-40"
                                placeholder="Paste full email body content here..."
                                value={emailBody}
                                onChange={(e) => setEmailBody(e.target.value)}
                            />
                        </div>
                    ) : (
                        <input
                            className="w-full bg-secondary p-4 rounded-xl border border-white/10 focus:border-primary outline-none transition-all text-lg"
                            placeholder={activeTab === 'url' ? 'https://example-phish-site.com/login' : 'Enter SMS text message...'}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                    )}

                    <button
                        onClick={handleScan}
                        disabled={loading}
                        className="w-full py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Shield className="w-6 h-6" />}
                        {loading ? 'Analyzing Content...' : 'Initiate Deep Scan'}
                    </button>
                </div>
            </div>

            {result && (
                <div className={`glass p-8 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 border-l-8 ${result.verdict === 'phishing' ? 'border-danger' :
                        result.verdict === 'suspicious' ? 'border-warning' : 'border-accent'
                    }`}>
                    <div className="flex justify-between items-start mb-6">
                        <div className="space-y-1">
                            <h2 className="text-3xl font-bold flex items-center gap-3 capitalize">
                                {result.verdict === 'phishing' ? <AlertTriangle className="text-danger w-8 h-8" /> : <CheckCircle2 className="text-accent w-8 h-8" />}
                                Verdict: {result.verdict}
                            </h2>
                            <p className="text-muted-foreground">Confidence Level: {result.confidence * 100}%</p>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-black text-white">{result.risk_score}</div>
                            <div className="text-xs font-bold text-muted-foreground">RISK SCORE</div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg border-b border-white/10 pb-2">Analysis Breakdown</h3>
                            <ul className="space-y-3">
                                {result.explanation.map((e, idx) => (
                                    <li key={idx} className="flex gap-3 text-sm text-slate-300">
                                        <span className="text-primary font-bold">▶</span>
                                        {e}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {result.threat_intel_hits?.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg border-b border-white/10 pb-2">Threat Intel Hits</h3>
                                <div className="space-y-2">
                                    {result.threat_intel_hits.map((hit, idx) => (
                                        <div key={idx} className="bg-danger/10 p-3 rounded-lg flex justify-between">
                                            <span className="font-bold text-danger">{hit.source}</span>
                                            <span className="text-xs bg-danger text-white px-2 py-1 rounded">Confirmed Malicious</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Scanner;
