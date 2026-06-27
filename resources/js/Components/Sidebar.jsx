import { useState } from 'react';
import { Link } from '@inertiajs/react';

const NAV_ITEMS = [
    {
        icon: 'dashboard',
        label: 'Dashboard',
        href: route('dashboard'),
        active: route().current('dashboard'),
    },
    {
        icon: 'confirmation_number',
        label: 'Ticket Queue',
        href: route('tickets'),
        active: route().current('tickets'),
    },
    {
        icon: 'inventory_2',
        label: 'Asset Management',
        href: route().has('assets.index')
            ? route('assets.index')
            : null,
        active: route().current('assets.*'),
    },
    {
        icon: 'lan',
        label: 'Network Health',
        href: route().has('network.index')
            ? route('network.index')
            : null,
        active: route().current('network.*'),
    },
    {
        icon: 'assessment',
        label: 'SLA Reports',
        href: route().has('reports.index')
            ? route('reports.index')
            : null,
        active: route().current('reports.*'),
    },
    {
        icon: 'settings',
        label: 'Settings',
        href: route().has('settings.index')
            ? route('settings.index')
            : null,
        active: route().current('settings.*'),
    },
    {
        icon: 'lunch_dining',
        label: 'Order Food',
        href: null,
        active: false,
    },
];

const BOTTOM_NAV_ITEMS = [
    {
        icon: 'menu_book',
        label: 'Knowledge Base',
        href: route().has('knowledge.index')
            ? route('knowledge.index')
            : null,
        active: route().current('knowledge.*'),
    },
    {
        icon: 'contact_support',
        label: 'Support',
        href: route().has('support.index')
            ? route('support.index')
            : null,
        active: route().current('support.*'),
    },
];

function NavItem({ item, index }) {
    const [hover, setHover] = useState(false);

    const style = {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '10px 16px',
        margin: '4px 8px',
        borderRadius: '10px',
        textDecoration: 'none',
        fontSize: '13px',
        transition: 'all .2s',
        cursor: item.href ? 'pointer' : 'not-allowed',
        color: item.active
            ? '#2563eb'
            : hover
            ? '#ffffff'
            : '#cbd5e1',
        background: item.active
            ? 'rgba(37,99,235,.15)'
            : hover
            ? 'rgba(255,255,255,.05)'
            : 'transparent',
        borderLeft: item.active
            ? '4px solid #2563eb'
            : '4px solid transparent',
        opacity: item.href ? 1 : 0.5,
        animation: `fadeIn .3s ease ${index * 50}ms both`,
    };

    const content = (
        <>
            <span className="material-symbols-outlined">
                {item.icon}
            </span>
            {item.label}
        </>
    );

    if (!item.href) {
        return <div style={style}>{content}</div>;
    }

    return (
        <Link
            href={item.href}
            style={style}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
        >
            {content}
        </Link>
    );
}

export default function Sidebar({ onLogout }) {
    return (
        <>
            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity:0;
                        transform:translateX(-20px);
                    }
                    to {
                        opacity:1;
                        transform:translateX(0);
                    }
                }
            `}</style>

            <aside
                style={{
                    width: '260px',
                    height: '100vh',
                    background: '#0f172a',
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRight: '1px solid #1e293b',
                    zIndex: 50,
                }}
            >
                <div
                    style={{
                        padding: '24px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                >
                    <div
                        style={{
                            width: 42,
                            height: 42,
                            borderRadius: 12,
                            background: '#2563eb',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <span
                            className="material-symbols-outlined"
                            style={{ color: '#fff' }}
                        >
                            terminal
                        </span>
                    </div>

                    <div>
                        <div
                            style={{
                                color: '#fff',
                                fontWeight: 'bold',
                                fontSize: '20px',
                            }}
                        >
                            TechOps
                        </div>

                        <small style={{ color: '#94a3b8' }}>
                            Enterprise Support
                        </small>
                    </div>
                </div>

                <nav style={{ flex: 1 }}>
                    {NAV_ITEMS.map((item, i) => (
                        <NavItem
                            key={item.label}
                            item={item}
                            index={i}
                        />
                    ))}
                </nav>

                <div
                    style={{
                        borderTop: '1px solid #1e293b',
                        padding: '16px 0',
                    }}
                >
                    {BOTTOM_NAV_ITEMS.map((item, i) => (
                        <NavItem
                            key={item.label}
                            item={item}
                            index={i + NAV_ITEMS.length}
                        />
                    ))}

                    <div
                        style={{
                            margin: '20px 10px 0',
                            padding: '12px',
                            borderRadius: '12px',
                            background: '#1e293b',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                        }}
                    >
                        <div
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                background: '#2563eb',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                color: '#fff',
                            }}
                        >
                            A
                        </div>

                        <div style={{ flex: 1 }}>
                            <div
                                style={{
                                    color: '#fff',
                                    fontSize: '13px',
                                }}
                            >
                                IT Admin
                            </div>

                            <small style={{ color: '#94a3b8' }}>
                                Level 3 Specialist
                            </small>
                        </div>

                        <button
                            onClick={onLogout}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#fff',
                                cursor: 'pointer',
                            }}
                        >
                            <span className="material-symbols-outlined">
                                logout
                            </span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}