import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ── Static Data ───────────────────────────────────────────────────────────────
const ASSETS = [
    {
        id: 'AS-4492', name: 'SRV-DC4-L3-09', type: 'Compute Node',
        status: 'Online', statusColor: '#2563eb', pulse: true,
        gradient: 'linear-gradient(135deg, rgba(37,99,235,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Power', value: '742W' }, { label: 'Temp', value: '42°C' }, { label: 'U-Pos', value: '09-12' }],
        actionIcon: 'restart_alt', actionLabel: 'Restart', dim: false,
    },
    {
        id: 'AS-4493', name: 'NET-CORE-SW02', type: 'Network Switch',
        status: 'Alert', statusColor: '#f97316', pulse: true, pulseColor: 'orange',
        gradient: 'linear-gradient(135deg, rgba(249,115,22,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Load', value: '88%' }, { label: 'Latency', value: '0.4ms' }, { label: 'U-Pos', value: '42' }],
        actionIcon: 'restart_alt', actionLabel: 'Restart', dim: true,
    },
    {
        id: 'AS-4501', name: 'STOR-SAN-01', type: 'Storage Array',
        status: 'Online', statusColor: '#22c55e', pulse: true,
        gradient: 'linear-gradient(135deg, rgba(34,197,94,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Capacity', value: '4.2 PB' }, { label: 'Health', value: '99%' }, { label: 'U-Pos', value: '15-18' }],
        actionIcon: 'restart_alt', actionLabel: 'Restart', dim: false,
    },
    {
        id: 'AS-4612', name: 'BKUP-NODE-04', type: 'Backup Node',
        status: 'Standby', statusColor: '#64748b', pulse: false,
        gradient: 'linear-gradient(135deg, rgba(100,116,139,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Power', value: '12W' }, { label: 'Last Sync', value: '2m ago' }, { label: 'U-Pos', value: '02' }],
        actionIcon: 'power_settings_new', actionLabel: 'Power On', dim: true,
    },
    {
        id: 'AS-4770', name: 'EDGE-GW-S01', type: 'Edge Gateway',
        status: 'Online', statusColor: '#2563eb', pulse: true,
        gradient: 'linear-gradient(135deg, rgba(6,182,212,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Throughput', value: '10 Gbps' }, { label: 'Clients', value: '1,240' }, { label: 'U-Pos', value: '40' }],
        actionIcon: 'restart_alt', actionLabel: 'Restart', dim: false,
    },
    {
        id: 'AS-5100', name: 'GPU-NODE-H100', type: 'AI Training Cluster',
        status: 'Processing', statusColor: '#818cf8', pulse: true,
        gradient: 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(2,6,23,0.9))',
        metrics: [{ label: 'Power', value: '1.8 kW' }, { label: 'GPU Temp', value: '72°C' }, { label: 'U-Pos', value: '22-26' }],
        actionIcon: 'terminal', actionLabel: 'Console', dim: false,
    },
    {
        id: 'AS-5210', name: 'SHAFT-SERVO-01', type: '3D CAD Model',
        status: 'Online', statusColor: '#22c55e', pulse: true,
        modelUrl: '/models/shaft-for-servo.glb',
        metrics: [{ label: 'Material', value: 'Steel' }, { label: 'Format', value: 'GLB' }, { label: 'U-Pos', value: '—' }],
        actionIcon: 'view_in_ar', actionLabel: 'AR View', dim: false,
    },
];

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
    root: { display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#020617', color: '#f8fafc', fontFamily: "'Inter', sans-serif" },
    main: { marginLeft: '250px', display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflow: 'hidden', backgroundColor: '#020617' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', padding: '0 24px', borderBottom: '1px solid rgba(51,65,85,0.3)', backgroundColor: '#020617', flexShrink: 0 },
    searchWrap: { position: 'relative', width: '100%', maxWidth: '400px' },
    searchInput: { width: '100%', background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '9999px', padding: '8px 16px 8px 44px', fontSize: '14px', color: '#f8fafc', outline: 'none', fontFamily: "'Inter', sans-serif", boxSizing: 'border-box' },
    iconBtn: { padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', position: 'relative', transition: 'color 0.15s' },
    content: { flex: 1, overflowY: 'auto', padding: '24px' },
    grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
    card: { background: '#0f172a', borderRadius: '12px', border: '1px solid rgba(51,65,85,0.3)', overflow: 'hidden' },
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
@keyframes pulseDot {
    0%,100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.5); }
    50%      { box-shadow: 0 0 0 6px rgba(37,99,235,0); }
}
@keyframes pulseDotOrange {
    0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,0.5); }
    50%      { box-shadow: 0 0 0 6px rgba(249,115,22,0); }
}
@keyframes borderGlow {
    0%,100% { border-color: rgba(37,99,235,0.25); }
    50%      { border-color: rgba(37,99,235,0.65); }
}
@keyframes headerSlide {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
}

.asset-card-anim { animation: fadeSlideIn 0.5s ease both; }
.asset-card-anim:hover { border-color: rgba(37,99,235,0.4) !important; transform: translateY(-2px); transition: transform 0.2s, border-color 0.2s; }
.pulse-blue { animation: pulseDot 2s infinite; }
.pulse-orange { animation: pulseDotOrange 2s infinite; }
.border-glow { animation: borderGlow 3s infinite; }
.header-slide { animation: headerSlide 0.5s ease both; }

.asset-quick-actions { opacity: 0; transform: translateY(10px); transition: all 0.3s ease; }
.asset-card-anim:hover .asset-quick-actions { opacity: 1; transform: translateY(0); }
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

// ── Asset Visual (stand-in for the digital-twin viewport) ────────────────────
function AssetVisual({ gradient, dim }) {
    return (
        <div style={{ position: 'absolute', inset: 0, background: gradient, opacity: dim ? 0.6 : 1, filter: dim ? 'grayscale(0.4) brightness(0.85)' : 'none' }}>
            <div style={{
                position: 'absolute', inset: 0, opacity: 0.25,
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
            }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '90px', height: '90px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', transform: 'rotate(12deg)' }} />
                <div style={{ position: 'absolute', width: '60px', height: '60px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)', transform: 'rotate(-6deg)' }} />
            </div>
        </div>
    );
}

// ── 3D Model Viewer (Three.js + GLTFLoader) ───────────────────────────────────
function Model3DViewer({ modelUrl }) {
    const mountRef = useRef(null);
    const [status, setStatus] = useState('loading'); // loading | ready | error

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        let width = mount.clientWidth || 300;
        let height = mount.clientHeight || 300;

        const scene = new THREE.Scene();
        scene.background = null;

        const camera = new THREE.PerspectiveCamera(40, width / height, 0.01, 100);
        camera.position.set(2.2, 1.6, 2.2);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        mount.appendChild(renderer.domElement);

        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambient);
        const keyLight = new THREE.DirectionalLight(0x60a5fa, 1.4);
        keyLight.position.set(3, 5, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x2563eb, 0.8);
        rimLight.position.set(-4, -2, -3);
        scene.add(rimLight);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.6;
        controls.enableZoom = true;
        controls.minDistance = 0.5;
        controls.maxDistance = 10;

        let modelGroup = null;
        const loader = new GLTFLoader();
        loader.load(
            modelUrl,
            (gltf) => {
                modelGroup = gltf.scene;

                // Center + normalize scale so the part always fits the viewport
                const box = new THREE.Box3().setFromObject(modelGroup);
                const size = new THREE.Vector3();
                box.getSize(size);
                const center = new THREE.Vector3();
                box.getCenter(center);
                modelGroup.position.sub(center);
                const maxDim = Math.max(size.x, size.y, size.z) || 1;
                const scale = 1.4 / maxDim;
                modelGroup.scale.setScalar(scale);

                modelGroup.traverse((child) => {
                    if (child.isMesh) {
                        child.material = new THREE.MeshStandardMaterial({
                            color: 0x9ca3af,
                            metalness: 0.85,
                            roughness: 0.3,
                        });
                    }
                });

                scene.add(modelGroup);
                setStatus('ready');
            },
            undefined,
            (err) => {
                console.error('GLB load error:', err);
                setStatus('error');
            }
        );

        let frameId;
        const animate = () => {
            frameId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if (!mount) return;
            width = mount.clientWidth || width;
            height = mount.clientHeight || height;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        };
        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener('resize', handleResize);
            controls.dispose();
            renderer.dispose();
            if (modelGroup) {
                modelGroup.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry?.dispose();
                        child.material?.dispose();
                    }
                });
            }
            if (mount.contains(renderer.domElement)) {
                mount.removeChild(renderer.domElement);
            }
        };
    }, [modelUrl]);

    return (
        <div ref={mountRef} style={{ position: 'absolute', inset: 0 }}>
            {status === 'loading' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>
                    Loading 3D model...
                </div>
            )}
            {status === 'error' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#f97316', fontFamily: "'JetBrains Mono', monospace", padding: '0 16px', textAlign: 'center' }}>
                    Could not load model. Check that {modelUrl} is served from /public.
                </div>
            )}
        </div>
    );
}

// ── Asset Card ────────────────────────────────────────────────────────────────
function AssetCard({ asset, delay = 0 }) {
    return (
        <div className="asset-card-anim" style={{ ...S.card, display: 'flex', flexDirection: 'column', height: '420px', animationDelay: `${delay}s` }}>
            <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(51,65,85,0.3)' }}>
                <div>
                    <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{asset.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '10px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase' }}>ID: #{asset.id}</span>
                        {asset.type && (
                            <span style={{ fontSize: '9px', color: '#60a5fa', background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: '4px', padding: '1px 6px', fontWeight: 700, textTransform: 'uppercase' }}>{asset.type}</span>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: asset.statusColor }}>
                    <span className={asset.pulse ? (asset.pulseColor === 'orange' ? 'pulse-orange' : 'pulse-blue') : ''} style={{ width: '7px', height: '7px', borderRadius: '50%', background: asset.statusColor, display: 'inline-block' }} />
                    <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>{asset.status}</span>
                </div>
            </div>

            <div style={{ flex: 1, position: 'relative', background: 'rgba(15,23,42,0.3)' }}>
                {asset.modelUrl ? (
                    <Model3DViewer modelUrl={asset.modelUrl} />
                ) : (
                    <AssetVisual gradient={asset.gradient} dim={asset.dim} />
                )}

                <div className="asset-quick-actions" style={{ position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', background: 'rgba(2,6,23,0.5)', backdropFilter: 'blur(4px)' }}>
                    <button
                        onClick={() => asset.modelUrl && router.visit(`/assets/model/${asset.id}`)}
                        style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>visibility</span> Inspect
                    </button>
                    <button style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 14px', background: '#1e293b', color: '#f8fafc', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>{asset.actionIcon}</span> {asset.actionLabel}
                    </button>
                </div>
            </div>

            <div style={{ padding: '14px 16px', background: 'rgba(30,41,59,0.4)', borderTop: '1px solid rgba(51,65,85,0.3)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {asset.metrics.map(m => (
                    <div key={m.label} style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '9px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{m.label}</span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{m.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── AI Assistant Floating Panel ───────────────────────────────────────────────
function AIAssistantPanel({ onClose }) {
    return (
        <div className="border-glow" style={{ position: 'fixed', bottom: '24px', right: '24px', width: '320px', borderRadius: '16px', padding: '16px', zIndex: 50, display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(37,99,235,0.3)', boxShadow: '0 0 20px rgba(37,99,235,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(51,65,85,0.4)', paddingBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="pulse-blue" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2563eb', display: 'inline-block' }} />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Assistant Live</span>
                </div>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                </button>
            </div>
            <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.5 }}>
                Currently visualizing 6 high-priority assets. GPU-NODE-H100 is at peak thermals. Adjusting fan curves...
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ flex: 1, padding: '8px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Optimize</button>
                <button style={{ flex: 1, padding: '8px', background: '#1e293b', color: '#cbd5e1', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>Analytics</button>
            </div>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AssetManagement({ auth, assets = ASSETS }) {
    const [assistantOpen, setAssistantOpen] = useState(true);
    const [viewMode, setViewMode] = useState('Grid');

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <>
            <Head title="Asset Explorer | TechOps" />
            <style>{GLOBAL_CSS}</style>

            <div style={S.root}>
                <Sidebar onLogout={handleLogout} />

                <main style={S.main}>
                    {/* Header */}
                    <header className="header-slide" style={S.header}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1, maxWidth: '640px' }}>
                            <span style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', whiteSpace: 'nowrap' }}>Precision Enterprise</span>
                            <div style={S.searchWrap}>
                                <span className="material-symbols-outlined" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '18px' }}>search</span>
                                <input style={S.searchInput} placeholder="Search infrastructure assets..." type="text" />
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <button style={S.iconBtn}>
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>notifications</span>
                                <span style={{ position: 'absolute', top: '8px', right: '8px', width: '7px', height: '7px', background: '#ef4444', borderRadius: '50%', border: '2px solid #020617' }} />
                            </button>
                            <div style={{ width: '1px', height: '24px', background: 'rgba(51,65,85,0.3)' }} />
                            <LiveClock />
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', border: '1px solid rgba(51,65,85,0.5)' }}>
                                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #2563eb, #1e293b)' }} />
                            </div>
                        </div>
                    </header>

                    {/* Body */}
                    <div className="dash-scroll" style={S.content}>
                        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                                <div>
                                    <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#f8fafc' }}>Immersive Asset Explorer</h2>
                                    <p style={{ fontSize: '13px', color: '#64748b' }}>Real-time digital twin visualization for data center nodes</p>
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => setViewMode(v => v === 'Grid' ? 'List' : 'Grid')} style={{ padding: '8px 14px', background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '8px', color: '#cbd5e1', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                                        View: {viewMode}
                                    </button>
                                    <button style={{ padding: '8px 14px', background: '#2563eb', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                                        Sync Assets
                                    </button>
                                </div>
                            </div>

                            <div style={S.grid3}>
                                {assets.map((asset, i) => (
                                    <AssetCard asset={asset} delay={i * 0.08} key={asset.id} />
                                ))}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {assistantOpen ? (
                <AIAssistantPanel onClose={() => setAssistantOpen(false)} />
            ) : (
                <button onClick={() => setAssistantOpen(true)} style={{ position: 'fixed', bottom: '24px', right: '24px', width: '48px', height: '48px', borderRadius: '50%', background: '#2563eb', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 50, boxShadow: '0 0 20px rgba(37,99,235,0.3)' }}>
                    <span className="material-symbols-outlined">smart_toy</span>
                </button>
            )}
        </>
    );
}
