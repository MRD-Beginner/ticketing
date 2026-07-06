import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';

// ── Data ──────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { icon: 'dashboard',           label: 'Dashboard',        active: false },
    { icon: 'confirmation_number', label: 'Ticket Queue',     active: true  },
    { icon: 'inventory_2',         label: 'Asset Management', active: false },
    { icon: 'lan',                 label: 'Network Health',   active: false },
    { icon: 'assessment',          label: 'SLA Reports',      active: false },
    { icon: 'settings',            label: 'Settings',         active: false },
    { icon: 'lunch_dining',        label: 'Order Food',       active: false },
];

const BOTTOM_NAV = [
    { icon: 'menu_book',       label: 'Knowledge Base' },
    { icon: 'contact_support', label: 'Support'        },
];

const KPI = [
    { label: 'Active Tickets',  value: '1,284', numeric: 1284, sub: '+12%',  subColor: '#2563eb', subIcon: 'trending_up',   bar: 75, barColor: '#2563eb' },
    { label: 'Avg. Resolution', value: '42m',   numeric: 42,   sub: '-4m',   subColor: '#f97316', subIcon: 'trending_down', bar: 40, barColor: '#f97316' },
    { label: 'SLA Compliance',  value: '99.2%', numeric: 99.2, sub: '+0.2%', subColor: '#2563eb', subIcon: null,            bar: 99, barColor: '#22c55e' },
    { label: 'Customer Sat.',   value: '4.9/5', numeric: 4.9,  sub: '+0.1%', subColor: '#2563eb', subIcon: null,            bar: 90, barColor: '#2563eb' },
];

const TABS = ['All Tickets', 'Assigned to Me', 'Unassigned', 'Critical'];

const TICKETS = [
    {
        id: '#TCK-9402',
        subject: 'Network Outage: Sector 7G Hub',
        sub: 'Reported via: Auto-Monitor System',
        requester: 'Infrastructure Bot',
        priority: 'Critical',
        priorityColor: '#ef4444',
        priorityBg: 'rgba(68,16,16,0.4)',
        priorityBorder: 'rgba(239,68,68,0.2)',
        status: 'In Progress',
        statusColor: '#2563eb',
        statusDot: '#2563eb',
        assigned: 'avatars',
        sla: '00:14:22',
        slaColor: '#ef4444',
    },
    {
        id: '#TCK-9398',
        subject: 'SSO Authentication Failure',
        sub: 'Multiple users reporting login loops',
        requester: 'Sarah Jenkins',
        priority: 'High',
        priorityColor: '#f97316',
        priorityBg: 'rgba(188,72,0,0.3)',
        priorityBorder: 'rgba(249,115,22,0.2)',
        status: 'Open',
        statusColor: '#64748b',
        statusDot: '#64748b',
        assigned: 'unassigned',
        sla: '02:45:00',
        slaColor: '#64748b',
    },
    {
        id: '#TCK-9385',
        subject: 'Memory Leak in Production Cluster',
        sub: 'Node k8s-p-04 showing high swap usage',
        requester: 'SRE Monitor',
        priority: 'Medium',
        priorityColor: '#94a3b8',
        priorityBg: 'rgba(51,65,85,0.4)',
        priorityBorder: 'rgba(51,65,85,0.3)',
        status: 'Investigating',
        statusColor: '#2563eb',
        statusDot: '#2563eb',
        assigned: 'avatar',
        sla: '05:12:30',
        slaColor: '#64748b',
    },
];

const OUTAGES = [
    { icon: 'warning', color: '#ef4444', title: 'Internal LDAP Server', sub: 'NYC-Office-02 subnet timeout', time: '12m ago' },
    { icon: 'warning', color: '#f97316', title: 'VDI Cluster A-04',     sub: 'Degraded performance',         time: '1h ago'  },
];

const AI_SUGGESTIONS = ['Run Gateway Diagnostic', 'Bulk Assign NYC Tickets', 'Notify Users'];

// ── Animation hooks ───────────────────────────────────────────────────────────
function useFadeUp(delay = 0, enabled = true) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        if (!enabled) return;
        const t = setTimeout(() => setVisible(true), delay);
        return () => clearTimeout(t);
    }, [delay, enabled]);
    return {
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
    };
}

function useSlideIn(delay = 0) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setVisible(true), delay);
        return () => clearTimeout(t);
    }, [delay]);
    return {
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateX(0)' : 'translateX(-20px)',
        transition: `opacity 0.45s ease ${delay}ms, transform 0.45s ease ${delay}ms`,
    };
}

// ── AnimatedBar ───────────────────────────────────────────────────────────────
function AnimatedBar({ bar, barColor }) {
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setWidth(bar), 150);
        return () => clearTimeout(t);
    }, [bar]);
    return (
        <div style={{ marginTop: '12px', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${width}%`, background: barColor, borderRadius: '9999px', transition: 'width 1.1s cubic-bezier(0.4,0,0.2,1)' }} />
        </div>
    );
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, subColor, subIcon, bar, barColor, delay }) {
    const fade = useFadeUp(delay);
    const [hov, setHov] = useState(false);
    return (
        <div
            style={{
                ...fade,
                padding: '16px',
                background: '#1e293b',
                borderRadius: '6px',
                border: hov ? '1px solid rgba(37,99,235,0.35)' : '1px solid rgba(255,255,255,0.05)',
                boxShadow: hov ? '0 8px 24px rgba(37,99,235,0.1)' : 'none',
                cursor: 'default',
                transition: `${fade.transition}, border 0.2s, box-shadow 0.2s, transform 0.2s`,
                transform: `${hov ? 'translateY(-3px)' : 'translateY(0)'} ${fade.transform === 'translateY(0)' ? '' : fade.transform}`,
            }}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
        >
            <p style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>{label}</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '24px', fontWeight: 600, color: '#f8fafc', lineHeight: 1.2 }}>{value}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: subColor, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    {sub}
                    {subIcon && <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{subIcon}</span>}
                </span>
            </div>
            <AnimatedBar bar={bar} barColor={barColor} />
        </div>
    );
}

// ── Ticket Row ────────────────────────────────────────────────────────────────
function TicketRow({ ticket, index, selected, onSelect }) {
    const [hov, setHov] = useState(false);
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setMounted(true), index * 90 + 400);
        return () => clearTimeout(t);
    }, []);

    const isActive = selected || hov;

    return (
        <tr
            style={{
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                cursor: 'pointer',
                background: selected ? 'rgba(255,255,255,0.05)' : hov ? 'rgba(255,255,255,0.03)' : 'transparent',
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity 0.4s ease, transform 0.4s ease, background 0.15s',
                borderLeft: isActive ? `2px solid ${ticket.priorityColor}` : '2px solid transparent',
            }}
            onClick={onSelect}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
        >
            <td style={{ padding: '14px 24px', fontFamily: "'JetBrains Mono', monospace", color: '#2563eb', fontWeight: 700, fontSize: '13px' }}>{ticket.id}</td>
            <td style={{ padding: '14px 24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, color: isActive ? '#2563eb' : '#f8fafc', fontSize: '14px', transition: 'color 0.2s' }}>{ticket.subject}</span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>{ticket.sub}</span>
                </div>
            </td>
            <td style={{ padding: '14px 24px', fontSize: '13px', color: '#64748b' }}>{ticket.requester}</td>
            <td style={{ padding: '14px 24px', textAlign: 'center' }}>
                <span style={{ padding: '2px 8px', borderRadius: '4px', background: ticket.priorityBg, color: ticket.priorityColor, border: `1px solid ${ticket.priorityBorder}`, fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>
                    {ticket.priority}
                </span>
            </td>
            <td style={{ padding: '14px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: ticket.statusColor }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: ticket.statusDot, display: 'inline-block', animation: ticket.status === 'In Progress' ? 'statusPulse 2s infinite' : 'none', boxShadow: ticket.status === 'In Progress' ? `0 0 6px ${ticket.statusDot}` : 'none' }} />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{ticket.status}</span>
                </div>
            </td>
            <td style={{ padding: '14px 24px' }}>
                {ticket.assigned === 'unassigned'
                    ? <span style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>Unassigned</span>
                    : ticket.assigned === 'avatars'
                        ? <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#2563eb', border: '2px solid #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, color: '#fff' }}>J</div>
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#334155', border: '2px solid #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, color: '#94a3b8', marginLeft: '-6px' }}>+2</div>
                          </div>
                        : <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#475569', border: '2px solid #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, color: '#fff' }}>S</div>
                }
            </td>
            <td style={{ padding: '14px 24px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: '13px', color: ticket.slaColor }}>{ticket.sla}</td>
        </tr>
    );
}

// ── Outage Item ───────────────────────────────────────────────────────────────
function OutageItem({ outage, index }) {
    const slide = useSlideIn(index * 120 + 600);
    return (
        <div style={{ ...slide, padding: '8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'flex-start', gap: '8px', borderLeft: `2px solid ${outage.color}`, transition: `${slide.transition}, transform 0.2s` }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
            <span className="material-symbols-outlined" style={{ color: outage.color, fontSize: '20px', fontVariationSettings: "'FILL' 1", flexShrink: 0 }}>{outage.icon}</span>
            <div style={{ flex: 1 }}>
                <p style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>{outage.title}</p>
                <p style={{ fontSize: '10px', color: '#64748b' }}>{outage.sub}</p>
            </div>
            <span style={{ fontSize: '10px', fontFamily: "'JetBrains Mono', monospace", color: outage.color, flexShrink: 0 }}>{outage.time}</span>
        </div>
    );
}

// ── AI Copilot ────────────────────────────────────────────────────────────────
function AICopilot() {
    const [minimized, setMinimized] = useState(false);
    const [visible, setVisible] = useState(true);
    const [input, setInput] = useState('');

    if (!visible) return (
        <button onClick={() => setVisible(true)} style={{ position: 'fixed', bottom: '24px', right: '24px', width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #60a5fa)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'aiPulse 2s infinite', zIndex: 50, transition: 'transform 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
            <span className="material-symbols-outlined" style={{ color: '#fff', fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
        </button>
    );

    return (
        <div style={{
            position: 'fixed', bottom: '24px', right: '24px', width: '400px',
            background: 'rgba(30,41,59,0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)', zIndex: 50,
            display: 'flex', flexDirection: 'column',
            animation: 'aiPulse 2s infinite',
            transform: minimized ? 'translateY(calc(100% - 56px))' : 'translateY(0)',
            transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
        }}>
            {/* Header */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.05)', borderRadius: '12px 12px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(37,99,235,0.4)' }}>
                        <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: '20px', fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>TechOps AI Copilot</div>
                        <div style={{ fontSize: '10px', color: '#60a5fa' }}>Analyzing Ticket Queue...</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button onClick={() => setMinimized(!minimized)} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{minimized ? 'expand_less' : 'remove'}</span>
                    </button>
                    <button onClick={() => setVisible(false)} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div style={{ padding: '16px', height: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', animation: 'fadeInUp 0.4s ease' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '4px' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '13px', color: '#fff' }}>bolt</span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '0 12px 12px 12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <p style={{ fontSize: '12px', color: '#bfdbfe', lineHeight: 1.7 }}>
                            Hello Alex! I've identified a pattern in the recent <strong style={{ color: '#fff' }}>LDAP failure</strong> tickets. They all originate from the <strong style={{ color: '#fff' }}>NYC-Office-02</strong> subnet. Should I run a diagnostic on the local gateway?
                        </p>
                    </div>
                </div>
                <div>
                    <p style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', paddingLeft: '4px' }}>Suggested Actions</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {AI_SUGGESTIONS.map((s, i) => (
                            <button key={s}
                                style={{ padding: '4px 10px', background: i === 0 ? 'rgba(37,99,235,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${i === 0 ? 'rgba(37,99,235,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '9999px', fontSize: '10px', fontWeight: 700, color: i === 0 ? '#2563eb' : 'rgba(255,255,255,0.7)', cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s', animation: `fadeInUp 0.4s ease ${i * 80}ms both` }}
                                onMouseEnter={e => { e.currentTarget.style.background = i === 0 ? 'rgba(37,99,235,0.35)' : 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = i === 0 ? 'rgba(37,99,235,0.2)' : 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'scale(1)'; }}
                            >{s}</button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px' }}>
                <div style={{ position: 'relative' }}>
                    <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask Copilot..."
                        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 44px 10px 16px', fontSize: '12px', color: '#f8fafc', outline: 'none', fontFamily: "'Inter', sans-serif", boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                        onFocus={e => e.target.style.borderColor = 'rgba(37,99,235,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                    <button style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', transition: 'transform 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-50%) scale(1.2)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(-50%) scale(1)'}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function TicketManagement() {
    const [activeTab, setActiveTab] = useState('All Tickets');
    const [selectedRow, setSelectedRow] = useState(null);
    const headerFade = useFadeUp(0);
    const tableFade  = useFadeUp(300);
    const bottomFade = useFadeUp(500);

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=JetBrains+Mono&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { overflow: hidden; background: #020617; }
                .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; vertical-align: middle; }
                .custom-scroll::-webkit-scrollbar { width: 6px; }
                .custom-scroll::-webkit-scrollbar-track { background: #0f172a; }
                .custom-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }

                @keyframes aiPulse {
                    0%   { box-shadow: 0 0 0 0 rgba(37,99,235,0.4); }
                    70%  { box-shadow: 0 0 0 15px rgba(37,99,235,0); }
                    100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); }
                }
                @keyframes statusPulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50%       { opacity: 0.5; transform: scale(1.4); }
                }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideInSidebar {
                    from { opacity: 0; transform: translateX(-20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeInNav {
                    from { opacity: 0; transform: translateX(-10px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes headerSlide {
                    from { opacity: 0; transform: translateY(-12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes liveDot {
                    0%, 100% { opacity: 1; }
                    50%      { opacity: 0.3; }
                }
            `}</style>

            <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#020617', color: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
                <Sidebar />

                <main style={{ marginLeft: '250px', display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflow: 'hidden' }}>

                    {/* Header */}
                    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px', padding: '0 24px', background: '#020617', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0, animation: 'headerSlide 0.4s ease' }}>
                        <div style={{ position: 'relative', width: '100%', maxWidth: '480px' }}>
                            <span className="material-symbols-outlined" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '20px' }}>search</span>
                            <input placeholder="Search systems, tickets, or users..."
                                style={{ width: '100%', background: 'rgba(30,41,59,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '8px 16px 8px 44px', fontSize: '14px', color: '#f8fafc', outline: 'none', fontFamily: "'Inter', sans-serif", transition: 'border-color 0.2s, box-shadow 0.2s' }}
                                onFocus={e => { e.target.style.borderColor = 'rgba(37,99,235,0.5)'; e.target.style.boxShadow = '0 0 0 2px rgba(37,99,235,0.1)'; }}
                                onBlur={e  => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 12px', background: 'rgba(68,16,16,0.4)', color: '#ef4444', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.2)', fontSize: '12px', fontWeight: 600 }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>error</span>
                                3 High Priority
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {['notifications', 'history', 'help_outline'].map(icon => (
                                    <button key={icon} style={{ padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', position: 'relative', transition: 'color 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.color = '#f8fafc'}
                                        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                                    >
                                        <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>{icon}</span>
                                        {icon === 'notifications' && <span style={{ position: 'absolute', top: '8px', right: '8px', width: '6px', height: '6px', background: '#ef4444', borderRadius: '50%', border: '2px solid #020617', animation: 'statusPulse 2s infinite' }} />}
                                    </button>
                                ))}
                            </div>
                            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.05)' }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '4px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <span style={{ fontSize: '12px', color: '#64748b' }}>Region: <span style={{ color: '#f8fafc' }}>US-East-1</span></span>
                                <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#64748b' }}>expand_more</span>
                            </div>
                        </div>
                    </header>

                    {/* Scrollable Content */}
                    <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* KPI Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                            {KPI.map((k, i) => <KpiCard key={k.label} {...k} delay={i * 80} />)}
                        </div>

                        {/* Ticket Table */}
                        <div style={{ ...tableFade, background: '#0f172a', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>
                            {/* Table Toolbar */}
                            <div style={{ padding: '12px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: '8px', background: 'rgba(30,41,59,0.5)' }}>
                                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', minWidth: 0, flex: '1 1 auto' }}>
                                    {TABS.map(tab => (
                                        <button key={tab} onClick={() => setActiveTab(tab)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 600, color: activeTab === tab ? '#2563eb' : '#64748b', borderBottom: activeTab === tab ? '2px solid #2563eb' : '2px solid transparent', paddingBottom: '4px', transition: 'color 0.2s, border-color 0.2s' }}
                                            onMouseEnter={e => { if (activeTab !== tab) e.currentTarget.style.color = '#f8fafc'; }}
                                            onMouseLeave={e => { if (activeTab !== tab) e.currentTarget.style.color = '#64748b'; }}
                                        >{tab}</button>
                                    ))}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {['filter_list:Filter', 'sort:Sort'].map(item => {
                                        const [icon, label] = item.split(':');
                                        return (
                                            <button key={label}
                                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#f8fafc', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'background 0.2s' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{icon}</span>{label}
                                            </button>
                                        );
                                    })}
                                    <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)' }} />
                                    <button
                                        style={{ padding: '6px 12px', background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '6px', color: '#2563eb', fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'background 0.2s, box-shadow 0.2s' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.2)'; e.currentTarget.style.boxShadow = '0 0 12px rgba(37,99,235,0.2)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.1)'; e.currentTarget.style.boxShadow = 'none'; }}
                                    >Export CSV</button>
                                </div>
                            </div>

                            {/* Table */}
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#1e293b', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            {['ID', 'Subject', 'Requester', 'Priority', 'Status', 'Assigned', 'SLA'].map((h, i) => (
                                                <th key={h} style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: i === 3 ? 'center' : 'left' }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {TICKETS.map((ticket, i) => (
                                            <TicketRow key={ticket.id} ticket={ticket} index={i}
                                                selected={selectedRow === ticket.id}
                                                onSelect={() => setSelectedRow(selectedRow === ticket.id ? null : ticket.id)}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div style={{ padding: '8px 16px', background: 'rgba(30,41,59,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <p style={{ fontSize: '12px', color: '#64748b' }}>Showing 3 of 1,284 tickets</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <button style={{ padding: '4px', background: 'none', border: 'none', cursor: 'not-allowed', color: '#64748b', opacity: 0.3 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_left</span>
                                    </button>
                                    {[1, 2, 3, '...', 86].map((p, i) => (
                                        <button key={i} style={{ width: p === '...' ? 'auto' : '24px', height: '24px', borderRadius: '4px', background: p === 1 ? '#2563eb' : 'transparent', color: p === 1 ? '#fff' : '#64748b', border: 'none', cursor: 'pointer', fontSize: '10px', fontWeight: 700, padding: p === '...' ? '0 4px' : undefined, transition: 'background 0.2s' }}
                                            onMouseEnter={e => { if (p !== 1 && p !== '...') e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                                            onMouseLeave={e => { if (p !== 1) e.currentTarget.style.background = 'transparent'; }}
                                        >{p}</button>
                                    ))}
                                    <button style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', transition: 'color 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.color = '#f8fafc'}
                                        onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
                                    >
                                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_right</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Section: System Health + Active Outages */}
                        <div style={{ ...bottomFade, display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', paddingBottom: '32px' }}>
                            {/* System Health Monitor */}
                            <div style={{ background: '#0f172a', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 25px 50px rgba(0,0,0,0.3)', minHeight: '260px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#f8fafc' }}>System Health Monitor</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#22c55e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'liveDot 1.5s infinite' }} />
                                            Live Feed
                                        </span>
                                        <select style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', fontSize: '11px', padding: '4px 8px', color: '#f8fafc', outline: 'none', cursor: 'pointer' }}>
                                            <option>Last 6 Hours</option>
                                            <option>Last 24 Hours</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '6px', background: 'rgba(255,255,255,0.02)', position: 'relative', overflow: 'hidden', minHeight: '160px' }}>
                                    <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px', pointerEvents: 'none' }} />
                                    <div style={{ textAlign: 'center', zIndex: 1 }}>
                                        <div style={{ width: '48px', height: '48px', background: 'rgba(37,99,235,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                            <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#2563eb' }}>query_stats</span>
                                        </div>
                                        <p style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>Active Load Balancing</p>
                                        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>All systems operational in Region: US-EAST-1</p>
                                    </div>
                                </div>
                            </div>

                            {/* Active Outages */}
                            <div style={{ background: '#0f172a', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>
                                <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#f8fafc', marginBottom: '16px' }}>Active Outages</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {OUTAGES.map((outage, i) => (
                                        <OutageItem key={outage.title} outage={outage} index={i} />
                                    ))}
                                </div>
                                <button
                                    style={{ width: '100%', marginTop: '16px', padding: '8px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', background: 'none', fontSize: '11px', fontWeight: 700, color: '#64748b', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }}
                                    onMouseEnter={e => { e.currentTarget.style.color = '#f8fafc'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'none'; }}
                                >
                                    View Incident Dashboard
                                </button>
                            </div>
                        </div>
                    </div>
                </main>

                {/* <AICopilot /> */}
            </div>
        </>
    );
}
