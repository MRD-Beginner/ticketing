import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';

// ── Static Data ───────────────────────────────────────────────────────────────
const METRICS = [
    { label: 'Open Tickets', value: '142', sub: '+12%', subIcon: 'trending_up', subColor: '#2563eb', bar: 65, barColor: '#2563eb' },
    { label: 'Avg. Response', value: '18m', sub: '-4m', subIcon: 'trending_down', subColor: '#f97316', bar: 35, barColor: '#f97316' },
    { label: 'Active Assets', value: '2,481', sub: '99.2% Healthy', subColor: '#22c55e', bar: 92, barColor: '#22c55e', barGlow: true },
    { label: 'Uptime (SLA)', value: '99.98%', sub: 'Goal: 99.9% ✓', subColor: '#64748b', bar: 99, barColor: '#2563eb' },
];

const CHART_BARS = [
    { day: 'MON', pct: 60, val: 42 },
    { day: 'TUE', pct: 85, val: 58 },
    { day: 'WED', pct: 45, val: 31 },
    { day: 'THU', pct: 70, val: 49 },
    { day: 'FRI', pct: 95, val: 64 },
    { day: 'SAT', pct: 30, val: 21 },
    { day: 'SUN', pct: 25, val: 18 },
];

const ASSETS = [
    { icon: 'dns', iconColor: '#2563eb', iconBg: 'rgba(37,99,235,0.1)', name: 'NYC-VIRT-HOST-01', ip: '192.168.1.104', status: 'Online', statusColor: '#2563eb', pulse: true, type: 'Virtual Host', location: 'New York (E-1)', uptime: '242d 12h', load: '42%', loadColor: '#2563eb', loadBlink: false },
    { icon: 'storage', iconColor: '#f97316', iconBg: 'rgba(249,115,22,0.1)', name: 'LON-SAN-CLUSTER', ip: '10.0.4.12', status: 'Degraded', statusColor: '#f97316', pulse: true, pulseColor: 'orange', type: 'Storage Array', location: 'London (W-2)', uptime: '18d 04h', load: '89%', loadColor: '#f97316', loadBlink: true },
    { icon: 'router', iconColor: '#2563eb', iconBg: 'rgba(37,99,235,0.1)', name: 'CORE-GATEWAY-R1', ip: '172.16.0.1', status: 'Online', statusColor: '#2563eb', pulse: true, type: 'Gateway Router', location: 'Multi-Region', uptime: '1,241d 1h', load: '12%', loadColor: '#2563eb', loadBlink: false },
];

const TICKER_ITEMS = [
    { color: '#22c55e', icon: '▲', label: 'NYC-01', value: '99.9%' },
    { color: '#f97316', icon: '▼', label: 'LON-SAN', value: 'DEGRADED' },
    { color: '#2563eb', icon: '●', label: 'TICKETS', value: '142' },
    { color: '#22c55e', icon: '▲', label: 'SLA', value: '99.98%' },
    { color: '#2563eb', icon: '●', label: 'RESPONSE', value: '18m' },
    { color: '#22c55e', icon: '▲', label: 'ASSETS', value: '2,481 HEALTHY' },
    { color: '#ef4444', icon: '⚠', label: 'INC-2847', value: 'CRITICAL' },
];

const FEED_EVENTS = [
    { color: '#ef4444', text: 'INC-2847 escalated → P1' },
    { color: '#22c55e', text: 'NYC-01 health check passed' },
    { color: '#f97316', text: 'LON-SAN write lat: 842ms' },
    { color: '#2563eb', text: 'Gateway R1 keepalive OK' },
    { color: '#eab308', text: 'Backup retry queued US-W' },
    { color: '#22c55e', text: 'AP-South CDN 100% up' },
    { color: '#ef4444', text: 'Auth timeout +14 events' },
    { color: '#2563eb', text: 'Copilot model refresh done' },
];

const NETWORK_HEALTH = [
    { region: 'US-East', pct: 98, color: '#22c55e' },
    { region: 'EU-West', pct: 61, color: '#f97316', blink: true },
    { region: 'AP-South', pct: 94, color: '#22c55e' },
    { region: 'US-West', pct: 87, color: '#2563eb' },
];

const SEVERITY_ORDER = { Critical: 1, High: 2, Medium: 3 };

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
    root: { display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#020617', color: '#f8fafc', fontFamily: "'Inter', sans-serif" },
    main: { marginLeft: '250px', display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflow: 'hidden', backgroundColor: '#020617' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', padding: '0 24px', borderBottom: '1px solid rgba(51,65,85,0.3)', backgroundColor: '#020617', flexShrink: 0 },
    searchWrap: { position: 'relative', width: '100%', maxWidth: '400px' },
    searchInput: { width: '100%', background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '9999px', padding: '8px 16px 8px 44px', fontSize: '14px', color: '#f8fafc', outline: 'none', fontFamily: "'Inter', sans-serif", boxSizing: 'border-box' },
    alertBadge: { display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 12px', background: 'rgba(68,16,16,0.4)', color: '#ef4444', borderRadius: '9999px', border: '1px solid rgba(239,68,68,0.3)', fontSize: '12px', fontWeight: 600 },
    iconBtn: { padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', position: 'relative', transition: 'color 0.15s' },
    content: { flex: 1, overflowY: 'auto', padding: '24px' },
    grid4: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
    card: { background: '#0f172a', borderRadius: '12px', border: '1px solid rgba(51,65,85,0.3)', padding: '16px' },
};

// ── Keyframes injected once ───────────────────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
body { overflow: hidden; }
.dash-scroll::-webkit-scrollbar { width: 6px; }
.dash-scroll::-webkit-scrollbar-track { background: #020617; }
.dash-scroll::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }

@keyframes fadeSlideIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
}
@keyframes barGrow {
    from { width: 0; }
}
@keyframes barChartGrow {
    from { height: 0; }
}
@keyframes pulseDot {
    0%,100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.5); }
    50%      { box-shadow: 0 0 0 6px rgba(37,99,235,0); }
}
@keyframes pulseDotOrange {
    0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,0.5); }
    50%      { box-shadow: 0 0 0 6px rgba(249,115,22,0); }
}
@keyframes statusBlink {
    0%,100% { opacity: 1; }
    50%      { opacity: 0.35; }
}
@keyframes borderGlow {
    0%,100% { border-color: rgba(37,99,235,0.25); }
    50%      { border-color: rgba(37,99,235,0.65); }
}
@keyframes ticker {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
}
@keyframes floatFeed {
    0%   { opacity: 0; transform: translateY(4px); }
    15%  { opacity: 1; transform: translateY(0); }
    85%  { opacity: 1; }
    100% { opacity: 0; }
}
@keyframes progressPulse {
    0%,100% { opacity: 1; }
    50%      { opacity: 0.6; }
}
@keyframes headerSlide {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
}
@keyframes dotPulse {
    0%,80%,100% { transform: scale(0.6); opacity: 0.4; }
    40%         { transform: scale(1); opacity: 1; }
}

.metric-card-anim { animation: fadeSlideIn 0.5s ease both; }
.metric-card-anim:hover { border-color: rgba(37,99,235,0.4) !important; transform: translateY(-2px); transition: transform 0.2s, border-color 0.2s; }
.bar-grow { animation: barGrow 1.2s ease both; }
.bar-chart-grow { animation: barChartGrow 1s ease both; transform-origin: bottom; }
.pulse-blue { animation: pulseDot 2s infinite; }
.pulse-orange { animation: pulseDotOrange 2s infinite; }
.alert-blink { animation: statusBlink 2s infinite; }
.load-blink { animation: statusBlink 1.5s infinite; }
.border-glow { animation: borderGlow 3s infinite; }
.header-slide { animation: headerSlide 0.5s ease both; }
.feed-item-anim { animation: floatFeed 4s ease forwards; }
.progress-pulse { animation: progressPulse 2s infinite; }
.typing-dot { animation: dotPulse 1.4s infinite ease-in-out; }
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }

.chart-bar-wrap:hover .bar-chart-item { background: #2563eb !important; }
.asset-row:hover { background: rgba(30,41,59,0.3) !important; }
.incident-row-hover:hover { background: rgba(30,41,59,0.5) !important; }
`;

// ── Live Clock ─────────────────────────────────────────────────────────────────
function LiveClock() {
    const [time, setTime] = useState('');
    useEffect(() => {
        const tick = () => {
            const n = new Date();
            const pad = v => String(v).padStart(2, '0');
            setTime(`${pad(n.getUTCHours())}:${pad(n.getUTCMinutes())}:${pad(n.getUTCSeconds())} UTC`);
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);
    return <span style={{ fontSize: '11px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{time}</span>;
}

// ── Ticker ────────────────────────────────────────────────────────────────────
function Ticker() {
    const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
    return (
        <div style={{ flex: 1, overflow: 'hidden', margin: '0 20px', border: '1px solid rgba(51,65,85,0.3)', borderRadius: '4px', padding: '4px 0', background: 'rgba(15,23,42,0.5)' }}>
            <div style={{ display: 'flex', gap: '40px', whiteSpace: 'nowrap', animation: 'ticker 22s linear infinite' }}>
                {doubled.map((item, i) => (
                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '10px', fontFamily: "'JetBrains Mono', monospace" }}>
                        <span style={{ color: item.color }}>{item.icon}</span>
                        <span style={{ color: '#64748b' }}>{item.label}</span>
                        <span style={{ color: item.color === '#2563eb' ? '#f8fafc' : item.color }}>{item.value}</span>
                    </span>
                ))}
            </div>
        </div>
    );
}

// ── Metric Card ───────────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, subIcon, subColor, bar, barColor, barGlow, delay = 0 }) {
    return (
        <div className="metric-card-anim" style={{ ...S.card, animationDelay: `${delay}s` }}>
            <p style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>{label}</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '22px', fontWeight: 700, color: '#f8fafc' }}>{value}</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: subColor, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {sub}
                    {subIcon && <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{subIcon}</span>}
                </span>
            </div>
            <div style={{ marginTop: '10px', height: '5px', background: '#334155', borderRadius: '9999px', overflow: 'hidden' }}>
                <div className="bar-grow" style={{ height: '100%', width: `${bar}%`, background: barColor, borderRadius: '9999px', boxShadow: barGlow ? '0 0 8px rgba(34,197,94,0.4)' : 'none', animationDelay: `${delay + 0.4}s` }} />
            </div>
        </div>
    );
}

// ── Live Feed ─────────────────────────────────────────────────────────────────
function LiveFeed() {
    const [items, setItems] = useState(FEED_EVENTS.slice(0, 4));
    const idxRef = useRef(4);
    useEffect(() => {
        const id = setInterval(() => {
            const next = FEED_EVENTS[idxRef.current % FEED_EVENTS.length];
            idxRef.current++;
            setItems(prev => [next, ...prev].slice(0, 5));
        }, 3500);
        return () => clearInterval(id);
    }, []);
    return (
        <div style={{ maxHeight: '110px', overflow: 'hidden' }}>
            {items.map((e, i) => (
                <div key={i} className={i === 0 ? 'feed-item-anim' : ''} style={{ fontSize: '10px', color: i === 0 ? '#94a3b8' : '#64748b', padding: '3px 0', borderBottom: '1px solid rgba(51,65,85,0.1)', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: "'JetBrains Mono', monospace" }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: e.color, flexShrink: 0, display: 'inline-block' }} />
                    {e.text}
                </div>
            ))}
        </div>
    );
}

// ── Network Health ────────────────────────────────────────────────────────────
function NetworkHealth() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {NETWORK_HEALTH.map((r, i) => (
                <div key={r.region} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '10px', color: '#64748b', width: '62px', flexShrink: 0 }}>{r.region}</span>
                    <div style={{ flex: 1, height: '4px', background: '#1e293b', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div className={`bar-grow${r.blink ? ' progress-pulse' : ''}`} style={{ height: '100%', width: `${r.pct}%`, background: r.color, borderRadius: '9999px', animationDelay: `${0.5 + i * 0.15}s` }} />
                    </div>
                    <span style={{ fontSize: '9px', color: r.color, fontFamily: "'JetBrains Mono', monospace", width: '28px', textAlign: 'right' }}>{r.pct}%</span>
                </div>
            ))}
        </div>
    );
}

// ── Bar Chart ─────────────────────────────────────────────────────────────────
function BarChart() {
    const [activeRange, setActiveRange] = useState('30D');
    const [hovered, setHovered] = useState(null);

    return (
        <div style={{ ...S.card, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginBottom: '2px' }}>Ticket Volume Trends</h3>
                    <p style={{ fontSize: '12px', color: '#64748b' }}>Daily incident count across enterprise regions</p>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    {['7D', '30D', '90D'].map(r => (
                        <button key={r} onClick={() => setActiveRange(r)} style={{ padding: '4px 8px', borderRadius: '6px', background: activeRange === r ? '#2563eb' : '#1e293b', color: activeRange === r ? '#fff' : '#94a3b8', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: activeRange === r ? 700 : 400, fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }}>{r}</button>
                    ))}
                </div>
            </div>
            <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px', padding: '0 8px', position: 'relative' }}>
                {CHART_BARS.map((b, i) => (
                    <div key={b.day} className="chart-bar-wrap" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end', cursor: 'pointer' }}
                        onMouseEnter={() => setHovered(b.day)}
                        onMouseLeave={() => setHovered(null)}
                    >
                        <div className="bar-chart-item" style={{ width: '100%', position: 'relative', height: `${b.pct}%`, background: hovered === b.day ? '#2563eb' : 'rgba(37,99,235,0.2)', borderRadius: '4px 4px 0 0', transition: 'background 0.2s', animationName: 'barChartGrow', animationDuration: '1s', animationTimingFunction: 'ease', animationFillMode: 'both', animationDelay: `${0.3 + i * 0.07}s` }}>
                            {hovered === b.day && (
                                <div style={{ position: 'absolute', top: '-28px', left: '50%', transform: 'translateX(-50%)', background: '#334155', color: '#fff', fontSize: '10px', padding: '3px 8px', borderRadius: '4px', whiteSpace: 'nowrap', zIndex: 10 }}>{b.val}</div>
                            )}
                        </div>
                        <span style={{ fontSize: '9px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{b.day}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Priority Incidents ────────────────────────────────────────────────────────
function PriorityIncidents({ incidents = [] }) {
    if (incidents.length === 0) {
        return (
            <div style={{ ...S.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: '#64748b', fontSize: '13px' }}>Loading incidents...</p>
            </div>
        );
    }

    const counts = incidents.reduce((acc, inc) => {
        acc[inc.severity] = (acc[inc.severity] || 0) + 1;
        return acc;
    }, {});

    const colorMap = {
        Critical: { color: '#ef4444', bg: 'rgba(68,16,16,0.4)', border: 'rgba(239,68,68,0.2)' },
        High:     { color: '#f97316', bg: 'rgba(188,72,0,0.3)', border: 'rgba(249,115,22,0.2)' },
        Medium:   { color: '#eab308', bg: 'rgba(113,63,18,0.3)', border: 'rgba(234,179,8,0.2)' },
    };

    return (
        <div style={{ ...S.card, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(51,65,85,0.3)', background: 'rgba(30,41,59,0.5)' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>Priority Incidents</h3>
                <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>Requires immediate technician action</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {Object.entries(counts)
                        .sort(([a], [b]) => (SEVERITY_ORDER[a] || 9) - (SEVERITY_ORDER[b] || 9))
                        .map(([severity, count]) => {
                            const c = colorMap[severity] ?? { color: '#94a3b8', bg: 'rgba(51,65,85,0.4)', border: 'rgba(51,65,85,0.3)' };
                            return (
                                <span key={severity} style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 700 }}>
                                    {severity}: {count}
                                </span>
                            );
                        })}
                </div>
            </div>

            <div className="dash-scroll" style={{ overflowY: 'auto', maxHeight: '380px' }}>
                {incidents.map((inc, i) => (
                    <div key={inc.id} className="incident-row-hover"
                        style={{ padding: '14px 16px', borderBottom: '1px solid rgba(51,65,85,0.2)', cursor: 'pointer', transition: 'background 0.15s', animation: `fadeSlideIn 0.4s ${0.4 + i * 0.1}s ease both` }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ background: inc.severityBg, color: inc.severityColor, border: `1px solid ${inc.severityBorder}`, padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{inc.severity}</span>
                            <span style={{ fontSize: '10px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{inc.id}</span>
                        </div>
                        <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', margin: '4px 0' }}>{inc.title}</h4>
                        <p style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inc.desc}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '13px', color: '#64748b' }}>schedule</span>
                            <span style={{ fontSize: '10px', color: '#64748b' }}>{inc.time}</span>
                        </div>
                    </div>
                ))}
            </div>

            <button style={{ width: '100%', padding: '10px', background: 'rgba(30,41,59,0.5)', border: 'none', borderTop: '1px solid rgba(51,65,85,0.3)', color: '#2563eb', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(30,41,59,0.5)'}
            >
                View All Incidents
            </button>
        </div>
    );
}

// ── Assets Table ──────────────────────────────────────────────────────────────
function AssetsTable() {
    return (
        <div style={{ ...S.card, padding: 0, overflow: 'hidden', animation: 'fadeSlideIn 0.6s 0.4s ease both' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(51,65,85,0.3)', background: 'rgba(30,41,59,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>Infrastructure Assets</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['filter_list:Filter', 'sort:Sort'].map(item => {
                        const [icon, label] = item.split(':');
                        return (
                            <button key={label} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '8px', color: '#f8fafc', fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'background 0.15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#1e293b'}
                                onMouseLeave={e => e.currentTarget.style.background = '#0f172a'}
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{icon}</span>{label}
                            </button>
                        );
                    })}
                    <div style={{ width: '1px', background: 'rgba(51,65,85,0.3)', margin: '0 4px' }} />
                    <button style={{ padding: '6px 12px', background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '8px', color: '#2563eb', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.2)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.1)'; }}
                    >Export CSV</button>
                </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#1e293b', borderBottom: '1px solid rgba(51,65,85,0.3)' }}>
                            {['Asset Name', 'Status', 'Type', 'Location', 'Uptime', 'Load'].map((h, i) => (
                                <th key={h} style={{ padding: '10px 20px', fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i === 5 ? 'right' : 'left' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {ASSETS.map((asset, idx) => (
                            <tr key={asset.name} className="asset-row"
                                style={{ borderBottom: '1px solid rgba(51,65,85,0.2)', cursor: 'pointer', transition: 'background 0.15s', animation: `fadeSlideIn 0.4s ${0.5 + idx * 0.1}s ease both` }}
                            >
                                <td style={{ padding: '14px 20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <div style={{ padding: '7px', background: asset.iconBg, borderRadius: '8px' }}>
                                            <span className="material-symbols-outlined" style={{ color: asset.iconColor, fontSize: '18px' }}>{asset.icon}</span>
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '13px' }}>{asset.name}</div>
                                            <div style={{ fontSize: '10px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{asset.ip}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '14px 20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: asset.statusColor }}>
                                        <span className={asset.pulse ? (asset.pulseColor === 'orange' ? 'pulse-orange' : 'pulse-blue') : ''} style={{ width: '8px', height: '8px', borderRadius: '50%', background: asset.statusColor, display: 'inline-block' }} />
                                        <span style={{ fontSize: '12px', fontWeight: 600 }}>{asset.status}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '14px 20px', fontSize: '12px', color: '#94a3b8' }}>{asset.type}</td>
                                <td style={{ padding: '14px 20px', fontSize: '12px', color: '#94a3b8' }}>{asset.location}</td>
                                <td style={{ padding: '14px 20px', fontSize: '12px', color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace" }}>{asset.uptime}</td>
                                <td style={{ padding: '14px 20px', textAlign: 'right', fontSize: '12px', fontWeight: 700, color: asset.loadColor, fontFamily: "'JetBrains Mono', monospace' " }}>
                                    <span className={asset.loadBlink ? 'load-blink' : ''}>{asset.load}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div style={{ padding: '8px 16px', background: '#1e293b', borderTop: '1px solid rgba(51,65,85,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: '11px', color: '#64748b' }}>Showing 3 of 2,481 active assets</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button style={{ padding: '4px', background: 'none', border: 'none', cursor: 'not-allowed', color: '#64748b', opacity: 0.3 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_left</span>
                    </button>
                    {[1, 2, 3].map(p => (
                        <button key={p} style={{ width: '22px', height: '22px', borderRadius: '4px', background: p === 1 ? '#2563eb' : 'transparent', color: p === 1 ? '#fff' : '#64748b', border: 'none', cursor: 'pointer', fontSize: '10px', fontWeight: 700, transition: 'background 0.15s' }}>{p}</button>
                    ))}
                    <button style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_right</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Right Sidebar ─────────────────────────────────────────────────────────────
// function RightSidebar({ incidents }) {
//     const criticalCount = incidents.filter(i => i.severity === 'Critical').length;
//     return (
//         <div style={{ width: '260px', flexShrink: 0, borderLeft: '1px solid rgba(51,65,85,0.3)', background: '#0a1628', padding: '16px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', animation: 'fadeSlideIn 0.6s 0.3s ease both' }}>

//             {/* Alert summary */}
//             <div>
//                 <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Alert Summary</div>
//                 <div className="alert-blink border-glow" style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: '10px', padding: '12px' }}>
//                     <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.6 }}>
//                         Latency spike on <strong style={{ color: '#f8fafc' }}>LON-SAN</strong>. Write failure possible within ~2h.
//                     </div>
//                     <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '8px' }}>
//                         {['Run Diagnostics', 'Notify SRE', 'Check Replication'].map(s => (
//                             <span key={s} style={{ padding: '3px 8px', borderRadius: '9999px', fontSize: '9px', fontWeight: 700, background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.3)', color: '#60a5fa', cursor: 'pointer', transition: 'all 0.2s' }}
//                                 onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.25)'}
//                                 onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.1)'}
//                             >{s}</span>
//                         ))}
//                     </div>
//                 </div>
//             </div>

//             {/* Network health */}
//             <div>
//                 <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Network Health</div>
//                 <NetworkHealth />
//             </div>

//             {/* Live feed */}
//             <div>
//                 <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Live Activity</div>
//                 <LiveFeed />
//             </div>

//             {/* Mini bar chart */}
//             <div>
//                 <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>7-Day Volume</div>
//                 <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '44px' }}>
//                     {CHART_BARS.map((b, i) => (
//                         <div key={b.day} style={{ flex: 1, height: `${b.pct}%`, background: 'rgba(37,99,235,0.25)', borderRadius: '2px 2px 0 0', minWidth: '6px', animationName: 'barChartGrow', animationDuration: '1s', animationTimingFunction: 'ease', animationFillMode: 'both', animationDelay: `${0.6 + i * 0.06}s`, transformOrigin: 'bottom', transition: 'background 0.2s', cursor: 'pointer' }}
//                             onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
//                             onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.25)'}
//                             title={`${b.day}: ${b.val}`}
//                         />
//                     ))}
//                 </div>
//             </div>

//         </div>
//     );
// }

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Dashboard({ auth, incidents = [] }) {
    const handleLogout = () => {
        router.post(route('logout'));
    };

    const criticalCount = incidents.filter(i => i.severity === 'Critical').length;

    return (
        <>
            <Head title="Operations Dashboard | TechOps" />
            <style>{GLOBAL_CSS}</style>

            <div style={S.root}>
                <Sidebar onLogout={handleLogout} />

                <main style={S.main}>
                    {/* Header */}
                    <header className="header-slide" style={S.header}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, color: '#fff' }}>T</div>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>TechOps</div>
                                <div style={{ fontSize: '9px', color: '#2563eb', fontFamily: "'JetBrains Mono', monospace" }}>OPS DASHBOARD</div>
                            </div>
                        </div>

                        <Ticker />

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div className="alert-blink" style={S.alertBadge}>
                                <span className="material-symbols-outlined" style={{ fontSize: '15px', fontVariationSettings: "'FILL' 1" }}>error</span>
                                {criticalCount} High Priority
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {['notifications', 'history', 'help_outline'].map(icon => (
                                    <button key={icon} style={S.iconBtn}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{icon}</span>
                                        {icon === 'notifications' && (
                                            <span style={{ position: 'absolute', top: '8px', right: '8px', width: '7px', height: '7px', background: '#ef4444', borderRadius: '50%', border: '2px solid #020617' }} />
                                        )}
                                    </button>
                                ))}
                            </div>
                            <div style={{ width: '1px', height: '24px', background: 'rgba(51,65,85,0.3)' }} />
                            <LiveClock />
                        </div>
                    </header>

                    {/* Body */}
                    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                        <div className="dash-scroll" style={{ ...S.content, flex: 1 }}>
                            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                                {/* Metrics */}
                                <div style={S.grid4}>
                                    {METRICS.map((m, i) => <MetricCard key={m.label} {...m} delay={i * 0.07} />)}
                                </div>

                                {/* Mid row */}
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px', animation: 'fadeSlideIn 0.6s 0.2s ease both' }}>
                                    <BarChart />
                                    <PriorityIncidents incidents={incidents} />
                                </div>

                                {/* Assets */}
                                <AssetsTable />
                            </div>
                        </div>

                        {/* Right sidebar */}
                    </div>
                </main>
            </div>
        </>
    );
}
