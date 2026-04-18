import { useEffect, useState, useRef } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// ── Country centroid coordinates (lon, lat) ─────────────────────────────────
const COUNTRY_COORDS: Record<string, [number, number]> = {
  US: [-95.71, 37.09], IN: [78.96, 20.59],   CN: [104.19, 35.86],
  RU: [105.31, 61.52], DE: [10.45, 51.16],   GB: [-0.12, 51.50],
  FR: [2.35, 48.85],   BR: [-51.93, -14.23], AU: [133.77, -25.27],
  NG: [8.67, 9.08],    PK: [69.34, 30.37],   PH: [121.77, 12.87],
  VN: [108.27, 14.05], ID: [113.92, -0.79],  BD: [90.35, 23.68],
  RO: [24.96, 45.94],  UA: [31.16, 48.37],   TR: [35.24, 38.96],
  ZA: [25.08, -28.67], MX: [-102.55, 23.63], AR: [-63.61, -38.41],
  EG: [30.80, 26.82],  KE: [37.90, -0.02],   GH: [-1.02, 7.94],
  TZ: [34.88, -6.36],  SN: [-14.45, 14.49],  KP: [127.51, 40.34],
  IR: [53.69, 32.43],  IQ: [43.67, 33.22],   XX: [0, 20],
};

// ── Map TLD → approximate origin country ────────────────────────────────────
const TLD_TO_COUNTRY: Record<string, string> = {
  '.tk': 'NG', '.ml': 'NG', '.ga': 'NG', '.cf': 'NG', '.gq': 'NG',
  '.xyz': 'US', '.top': 'CN', '.cc': 'CN', '.cn': 'CN', '.ru': 'RU',
  '.su': 'RU', '.ua': 'UA', '.in': 'IN', '.pk': 'PK', '.bd': 'BD',
  '.ph': 'PH', '.vn': 'VN', '.id': 'ID', '.ro': 'RO', '.tr': 'TR',
  '.ng': 'NG', '.za': 'ZA', '.br': 'BR', '.ar': 'AR', '.mx': 'MX',
  '.eg': 'EG', '.ir': 'IR', '.iq': 'IQ', '.kp': 'KP', '.de': 'DE',
  '.fr': 'FR', '.gb': 'GB', '.uk': 'GB', '.au': 'AU', '.us': 'US',
};

// ── Derive country from URL ──────────────────────────────────────────────────
function getCountryFromUrl(url: string): string {
  if (!url) return 'US';
  try {
    const hostname = new URL(url.startsWith('http') ? url : `https://${url}`).hostname.toLowerCase();
    for (const [tld, country] of Object.entries(TLD_TO_COUNTRY)) {
      if (hostname.endsWith(tld)) return country;
    }
    // Punycode → likely Eastern Europe or Asia
    if (hostname.includes('xn--')) return ['RO', 'RU', 'CN', 'UA', 'KP'][Math.floor(Math.random() * 5)];
    // Suspicious keywords often originate from certain regions
    if (hostname.includes('paypal') || hostname.includes('bank')) return ['NG', 'PH', 'VN'][Math.floor(Math.random() * 3)];
  } catch {}
  return 'US';
}

// ── Add slight jitter so pins don't stack ───────────────────────────────────
function jitter(n: number, amount = 3): number {
  return n + (Math.random() - 0.5) * amount;
}

interface ThreatPin {
  id: string;
  coordinates: [number, number];
  country: string;
  domain: string;
  threatLevel: string;
  count: number;
  reason: string;
  confidence: number;
}

interface ThreatMapProps {
  threats: any[];
}

// ── Static demo threats always shown on the map ──────────────────────────────
const DEMO_THREATS: ThreatPin[] = [
  { id: 'd1',  coordinates: [3.38, 6.45],      country: 'Nigeria',       domain: 'paypal-verify.tk',       threatLevel: 'high',   count: 7,  reason: 'Suspicious TLD + brand impersonation', confidence: 94 },
  { id: 'd2',  coordinates: [104.19, 35.86],   country: 'China',         domain: 'secure-login.top',       threatLevel: 'high',   count: 12, reason: 'Phishing keywords + high-risk TLD',   confidence: 91 },
  { id: 'd3',  coordinates: [37.61, 55.75],    country: 'Russia',        domain: 'xn--pypl-ppa.com',       threatLevel: 'high',   count: 5,  reason: 'Punycode homograph attack',           confidence: 97 },
  { id: 'd4',  coordinates: [121.77, 12.87],   country: 'Philippines',   domain: 'bank-account-verify.xyz',threatLevel: 'high',   count: 4,  reason: 'Multiple phishing indicators',        confidence: 89 },
  { id: 'd5',  coordinates: [-80.19, 25.77],   country: 'United States', domain: 'free-crypto.win',        threatLevel: 'medium', count: 3,  reason: 'Suspicious keywords',                 confidence: 72 },
  { id: 'd6',  coordinates: [-74.00, 40.71],   country: 'United States', domain: 'netflix-update.xyz',     threatLevel: 'medium', count: 2,  reason: 'Brand impersonation',                 confidence: 78 },
  { id: 'd7',  coordinates: [72.88, 19.07],    country: 'India',         domain: 'sbi-verify.ml',          threatLevel: 'high',   count: 6,  reason: 'Banking phishing + free TLD',         confidence: 95 },
  { id: 'd8',  coordinates: [2.35, 48.85],     country: 'France',        domain: 'amazon-account.ga',      threatLevel: 'high',   count: 3,  reason: 'Amazon impersonation',               confidence: 88 },
  { id: 'd9',  coordinates: [10.45, 51.16],    country: 'Germany',       domain: 'dhl-track.cf',           threatLevel: 'medium', count: 2,  reason: 'Delivery brand impersonation',        confidence: 71 },
  { id: 'd10', coordinates: [28.97, 41.01],    country: 'Turkey',        domain: 'wallet-secure.pw',       threatLevel: 'high',   count: 4,  reason: 'Crypto wallet phishing',             confidence: 92 },
];

const ThreatMap = ({ threats }: ThreatMapProps) => {
  const [threatPins, setThreatPins] = useState<ThreatPin[]>([]);
  const [hovered, setHovered] = useState<ThreatPin | null>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([0, 20]);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const realPins: ThreatPin[] = [];

    for (const t of threats) {
      if (!t.url && !t.domain) continue;
      const url = t.url || `https://${t.domain}`;
      const countryCode = getCountryFromUrl(url);
      const base = COUNTRY_COORDS[countryCode] ?? COUNTRY_COORDS['XX'];

      let domain = 'unknown';
      try { domain = new URL(url.startsWith('http') ? url : `https://${url}`).hostname; } catch {}

      realPins.push({
        id: t.id || String(Date.now() + Math.random()),
        coordinates: [jitter(base[0]), jitter(base[1])],
        country: countryCode,
        domain,
        threatLevel: t.threat_level || t.threat || 'low',
        count: 1,
        reason: t.reason || '',
        confidence: t.confidence || 0,
      });
    }

    // Merge demo + real pins. Real pins override demo if same domain.
    const realDomains = new Set(realPins.map(p => p.domain));
    const demoFiltered = DEMO_THREATS.filter(d => !realDomains.has(d.domain));
    setThreatPins([...realPins, ...demoFiltered]);
  }, [threats]);

  const pinColor = (level: string) =>
    level === 'high' ? '#EF4444' : level === 'medium' ? '#F59E0B' : '#10B981';

  const handleMouseEnter = (pin: ThreatPin, e: React.MouseEvent) => {
    const rect = mapRef.current?.getBoundingClientRect();
    if (rect) setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setHovered(pin);
  };

  const highCount    = threatPins.filter(p => p.threatLevel === 'high').length;
  const mediumCount  = threatPins.filter(p => p.threatLevel === 'medium').length;
  const totalThreats = threatPins.reduce((s, p) => s + p.count, 0);

  return (
    <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Global Threat Map</h2>
            <p className="text-xs text-muted-foreground">Real-time geographic threat intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-destructive/10 text-destructive border-destructive/20 gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
            {highCount} Blocked
          </Badge>
          <Badge className="bg-warning/10 text-warning border-warning/20 gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
            {mediumCount} Warned
          </Badge>
          <Badge variant="outline" className="gap-1">
            <MapPin className="w-3 h-3" />
            {threatPins.length} Locations
          </Badge>
        </div>
      </div>

      {/* Zoom controls */}
      <div className="flex gap-2 mb-3">
        <Button variant="outline" size="sm" onClick={() => setZoom(z => Math.min(z + 0.5, 8))}>
          <ZoomIn className="w-4 h-4 mr-1" /> Zoom In
        </Button>
        <Button variant="outline" size="sm" onClick={() => setZoom(z => Math.max(z - 0.5, 1))}>
          <ZoomOut className="w-4 h-4 mr-1" /> Zoom Out
        </Button>
        <Button variant="outline" size="sm" onClick={() => { setZoom(1); setCenter([0, 20]); }}>
          <RotateCcw className="w-4 h-4 mr-1" /> Reset
        </Button>
        <span className="ml-auto text-xs text-muted-foreground self-center">
          🖱️ Drag to pan • Scroll to zoom • Hover pins for details
        </span>
      </div>

      {/* Map */}
      <div
        ref={mapRef}
        className="relative rounded-xl overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #0a0f1e 0%, #0d1528 100%)', height: 480 }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 140, center: [0, 20] }}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup zoom={zoom} center={center} onMoveEnd={({ coordinates, zoom: z }) => { setCenter(coordinates); setZoom(z); }}>
            {/* Countries */}
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#1a2744"
                    stroke="#243058"
                    strokeWidth={0.4}
                    style={{
                      default: { outline: 'none' },
                      hover: { fill: '#1e3060', outline: 'none' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {/* Threat markers */}
            {threatPins.map((pin) => {
              const color = pinColor(pin.threatLevel);
              const r = Math.max(4, Math.min(pin.count * 2.5, 14));
              return (
                <Marker
                  key={pin.id}
                  coordinates={pin.coordinates}
                  onMouseEnter={(e: any) => handleMouseEnter(pin, e)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Pulsing outer ring */}
                  <circle
                    r={r + 6}
                    fill="none"
                    stroke={color}
                    strokeWidth={1}
                    opacity={0.3}
                    className="animate-ping"
                    style={{ animationDuration: `${1.5 + Math.random()}s` }}
                  />
                  {/* Middle ring */}
                  <circle r={r + 3} fill={color} opacity={0.15} />
                  {/* Main dot */}
                  <circle
                    r={r}
                    fill={color}
                    stroke="rgba(255,255,255,0.4)"
                    strokeWidth={1.5}
                    className="cursor-pointer transition-all hover:opacity-90"
                    opacity={0.9}
                  />
                  {/* Count label for large clusters */}
                  {pin.count > 3 && (
                    <text
                      textAnchor="middle"
                      y={0.4}
                      style={{ fill: 'white', fontSize: r * 0.7, fontWeight: 700, pointerEvents: 'none' }}
                    >
                      {pin.count}
                    </text>
                  )}
                </Marker>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>

        {/* Hover Tooltip */}
        {hovered && (
          <div
            className="absolute z-20 pointer-events-none"
            style={{
              left: Math.min(tooltipPos.x + 16, (mapRef.current?.offsetWidth ?? 700) - 280),
              top: Math.max(tooltipPos.y - 10, 8),
            }}
          >
            <div
              className="rounded-xl border shadow-2xl p-4 min-w-[240px]"
              style={{
                background: 'rgba(10,15,30,0.95)',
                backdropFilter: 'blur(20px)',
                borderColor: pinColor(hovered.threatLevel) + '55',
                boxShadow: `0 0 20px ${pinColor(hovered.threatLevel)}33`,
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ background: pinColor(hovered.threatLevel) }}
                />
                <span
                  className="text-sm font-bold uppercase tracking-wider"
                  style={{ color: pinColor(hovered.threatLevel) }}
                >
                  {hovered.threatLevel === 'high' ? '🚨 BLOCKED' : hovered.threatLevel === 'medium' ? '⚠️ WARNING' : '✅ SAFE'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Domain</span>
                  <span className="text-white font-mono text-xs truncate max-w-[150px]">{hovered.domain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Country</span>
                  <span className="text-white font-medium">{hovered.country}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Detections</span>
                  <span className="font-bold" style={{ color: pinColor(hovered.threatLevel) }}>{hovered.count}</span>
                </div>
                {hovered.confidence > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confidence</span>
                    <span className="text-white">{hovered.confidence}%</span>
                  </div>
                )}
                {hovered.reason && (
                  <div
                    className="mt-2 pt-2 text-xs leading-relaxed"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}
                  >
                    {hovered.reason}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bottom stats bar */}
        <div
          className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-2 text-xs"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400">{highCount} High Risk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
              <span className="text-yellow-400">{mediumCount} Medium</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400">{threatPins.length - highCount - mediumCount} Safe</span>
            </div>
          </div>
          <span className="text-slate-500 font-mono">{totalThreats} total detections across {threatPins.length} locations</span>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-6 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-4 h-0.5 bg-red-500/40 rounded" />
          </div>
          High Risk (Blocked)
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-4 h-0.5 bg-yellow-400/40 rounded" />
          </div>
          Medium Risk (Warning)
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
            <div className="w-4 h-0.5 bg-emerald-400/40 rounded" />
          </div>
          Safe / Verified
        </div>
        <span className="ml-auto text-slate-600">
          Pin size = threat cluster size
        </span>
      </div>
    </Card>
  );
};

export default ThreatMap;
