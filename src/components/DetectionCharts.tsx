import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";

interface DetectionChartsProps {
  threats: any[];
}

const DetectionCharts = ({ threats }: DetectionChartsProps) => {
  // Calculate average scores per engine
  const engineAverages = [
    { name: "NLP", score: avg(threats, "nlp_score"), fill: "hsl(190, 100%, 50%)" },
    { name: "Visual", score: avg(threats, "visual_score"), fill: "hsl(45, 100%, 60%)" },
    { name: "Network", score: avg(threats, "network_score"), fill: "hsl(142, 76%, 46%)" },
    { name: "Behavioral", score: avg(threats, "behavior_score"), fill: "hsl(0, 84%, 60%)" },
    { name: "Social Eng.", score: avg(threats, "social_engineering_score"), fill: "hsl(280, 80%, 60%)" },
    { name: "URL Decomp.", score: avg(threats, "url_decomposition_score"), fill: "hsl(200, 80%, 55%)" },
    { name: "Adversarial", score: avg(threats, "adversarial_score"), fill: "hsl(330, 80%, 55%)" },
  ];

  // Threat level distribution
  const threatDist = [
    { name: "High", value: threats.filter(t => t.threat_level === "high").length, fill: "hsl(0, 84%, 60%)" },
    { name: "Medium", value: threats.filter(t => t.threat_level === "medium").length, fill: "hsl(45, 100%, 60%)" },
    { name: "Low", value: threats.filter(t => t.threat_level === "low").length, fill: "hsl(142, 76%, 46%)" },
  ].filter(d => d.value > 0);

  // Timeline data (last 7 entries)
  const timeline = threats.slice(0, 7).reverse().map((t, i) => ({
    name: `#${i + 1}`,
    NLP: t.nlp_score || 0,
    Visual: t.visual_score || 0,
    Network: t.network_score || 0,
    Behavioral: t.behavior_score || 0,
  }));

  // Indicator counts
  const indicators = [
    { name: "DOM Manipulation", count: threats.filter(t => t.dom_manipulation_detected).length },
    { name: "Credential Harvest", count: threats.filter(t => t.credential_harvesting_detected).length },
    { name: "Homograph", count: threats.filter(t => t.homograph_detected).length },
    { name: "QR Code", count: threats.filter(t => t.qr_code_detected).length },
    { name: "Deepfake", count: threats.filter(t => t.deepfake_detected).length },
    { name: "Obfuscation", count: threats.filter(t => t.obfuscation_detected).length },
  ].filter(d => d.count > 0);

  if (threats.length === 0) {
    return null;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 mb-8">
      {/* Engine Detection Rates */}
      <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
        <h3 className="text-lg font-bold text-foreground mb-4">Average Detection Scores by Engine</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={engineAverages}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "hsl(225, 28%, 10%)", border: "1px solid hsl(225, 20%, 20%)", borderRadius: 8, color: "hsl(190, 100%, 90%)" }} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {engineAverages.map((entry, index) => (
                <Cell key={index} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Threat Level Pie */}
      <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
        <h3 className="text-lg font-bold text-foreground mb-4">Threat Level Distribution</h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={threatDist} cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
              {threatDist.map((entry, index) => (
                <Cell key={index} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "hsl(225, 28%, 10%)", border: "1px solid hsl(225, 20%, 20%)", borderRadius: 8, color: "hsl(190, 100%, 90%)" }} />
          </PieChart>
        </ResponsiveContainer>
      </Card>

      {/* Score Timeline */}
      {timeline.length > 1 && (
        <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
          <h3 className="text-lg font-bold text-foreground mb-4">Recent Detection Scores Timeline</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 20%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(225, 28%, 10%)", border: "1px solid hsl(225, 20%, 20%)", borderRadius: 8, color: "hsl(190, 100%, 90%)" }} />
              <Legend wrapperStyle={{ color: "hsl(190, 100%, 90%)" }} />
              <Line type="monotone" dataKey="NLP" stroke="hsl(190, 100%, 50%)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Visual" stroke="hsl(45, 100%, 60%)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Network" stroke="hsl(142, 76%, 46%)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Behavioral" stroke="hsl(0, 84%, 60%)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Indicator Detection Counts */}
      {indicators.length > 0 && (
        <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
          <h3 className="text-lg font-bold text-foreground mb-4">Threat Indicators Detected</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={indicators} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 20%)" />
              <XAxis type="number" tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fill: "hsl(190, 20%, 60%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(225, 28%, 10%)", border: "1px solid hsl(225, 20%, 20%)", borderRadius: 8, color: "hsl(190, 100%, 90%)" }} />
              <Bar dataKey="count" fill="hsl(0, 84%, 60%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
};

function avg(threats: any[], key: string): number {
  if (threats.length === 0) return 0;
  const sum = threats.reduce((acc, t) => acc + (t[key] || 0), 0);
  return Math.round(sum / threats.length);
}

export default DetectionCharts;
