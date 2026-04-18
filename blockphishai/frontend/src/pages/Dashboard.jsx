import React, { useState, useEffect } from 'react';
import { Shield, AlertCircle, CheckCircle, Activity, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { name: '00:00', threats: 4 },
    { name: '04:00', threats: 10 },
    { name: '08:00', threats: 45 },
    { name: '12:00', threats: 30 },
    { name: '16:00', threats: 60 },
    { name: '20:00', threats: 25 },
];

const Dashboard = () => {
    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Threat Intelligence Dashboard</h1>
                <div className="flex gap-4">
                    <div className="px-4 py-2 bg-secondary rounded-lg flex items-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                        <span className="text-sm font-medium">Real-time Protection Active</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Scanned Today', value: '1,284', icon: Activity, color: 'text-primary' },
                    { label: 'Threats Blocked', value: '42', icon: Shield, color: 'text-danger' },
                    { label: 'Risk Level', value: 'Low', icon: AlertCircle, color: 'text-warning' },
                    { label: 'Clean URLs', value: '98.2%', icon: CheckCircle, color: 'text-accent' },
                ].map((stat, i) => (
                    <div key={i} className="glass p-6 rounded-2xl space-y-2">
                        <div className="flex justify-between items-center text-muted-foreground">
                            <span className="text-sm font-medium">{stat.label}</span>
                            <stat.icon className={`w-5 h-5 ${stat.color}`} />
                        </div>
                        <div className="text-2xl font-bold">{stat.value}</div>
                    </div>
                ))}
            </div>

            {/* Analytics Chart */}
            <div className="glass p-8 rounded-2xl h-80">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Threat Activity (24h)
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                        <Area type="monotone" dataKey="threats" stroke="#3b82f6" fillOpacity={1} fill="url(#colorThreats)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Live Feed Table */}
            <div className="glass rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold">Recent Threat Identifications</h3>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-sm text-muted-foreground">
                        <tr>
                            <th className="p-4">Time</th>
                            <th className="p-4">Indicator</th>
                            <th className="p-4">Engine Verdict</th>
                            <th className="p-4">Confidence</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {[
                            { time: '2 mins ago', type: 'URL', target: 'login-secure-vault.xyz', verdict: 'Phishing', conf: '98.5%' },
                            { time: '15 mins ago', type: 'Email', target: 'Urgent: Action Required...', verdict: 'Suspicious', conf: '74.2%' },
                            { time: '1h ago', type: 'URL', target: 'bankofamerica.com/auth', verdict: 'Safe', conf: '99.9%' },
                        ].map((row, i) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 text-sm">{row.time}</td>
                                <td className="p-4 font-mono text-xs">{row.target}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${row.verdict === 'Phishing' ? 'bg-danger/20 text-danger' :
                                            row.verdict === 'Suspicious' ? 'bg-warning/20 text-warning' : 'bg-accent/20 text-accent'
                                        }`}>
                                        {row.verdict}
                                    </span>
                                </td>
                                <td className="p-4 text-sm">{row.conf}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;
