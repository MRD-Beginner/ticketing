import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import Sidebar from '@/components/Sidebar';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ── Default asset (fallback for standalone testing; normally passed via Inertia props) ──
const DEFAULT_ASSET = {
    id: 'AS-5210',
    name: 'SHAFT-SERVO-01',
    type: '3D CAD Model',
    status: 'Online',
    statusColor: '#22c55e',
    modelUrl: '/models/shaft-for-servo.glb',
    specs: [
        { label: 'Material', value: 'Steel' },
        { label: 'Format', value: 'GLB' },
        { label: 'File Size', value: '68 KB' },
        { label: 'Source', value: 'Blender 4.0' },
        { label: 'Last Sync', value: 'Just now' },
        { label: 'U-Pos', value: '—' },
    ],
};

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
    root: { display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#020617', color: '#f8fafc', fontFamily: "'Inter', sans-serif" },
    main: { marginLeft: '250px', display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflow: 'hidden', backgroundColor: '#020617' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', padding: '0 24px', borderBottom: '1px solid rgba(51,65,85,0.3)', backgroundColor: '#020617', flexShrink: 0 },
    iconBtn: { padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', position: 'relative', transition: 'color 0.15s' },
    content: { flex: 1, overflowY: 'auto', padding: '24px' },
    card: { background: '#0f172a', borderRadius: '12px', border: '1px solid rgba(51,65,85,0.3)', overflow: 'hidden' },
};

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
@keyframes headerSlide {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
}
.pulse-blue { animation: pulseDot 2s infinite; }
.header-slide { animation: headerSlide 0.5s ease both; }
.panel-anim { animation: fadeSlideIn 0.5s ease both; }

.view-btn { transition: background 0.15s, border-color 0.15s, transform 0.1s; }
.view-btn:hover { background: #1e293b !important; border-color: rgba(37,99,235,0.5) !important; }
.view-btn:active { transform: scale(0.94); }
.view-btn.active { background: #2563eb !important; border-color: #2563eb !important; color: #fff !important; }

.toggle-track { position: relative; width: 40px; height: 22px; border-radius: 9999px; cursor: pointer; transition: background 0.2s; flex-shrink: 0; }
.toggle-thumb { position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform 0.2s; }

.zoom-btn { transition: background 0.15s; }
.zoom-btn:hover { background: #1e293b !important; }
.zoom-btn:active { transform: scale(0.92); }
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

// ── Helpers for part highlighting ─────────────────────────────────────────────
const HOVER_COLOR = new THREE.Color(0x2563eb);
const SELECT_COLOR = new THREE.Color(0xf59e0b);

function humanizePartName(name = '') {
    return name.replace(/\.\d+$/, '').trim();
}

// ── 3D Viewer with imperative camera control ──────────────────────────────────
const ModelViewport = forwardRef(function ModelViewport({ modelUrl, onLoaded, onPartsDetected, onHoverChange, onSelectChange }, ref) {
    const mountRef = useRef(null);
    const sceneRef = useRef({});
    const [status, setStatus] = useState('loading');

    useImperativeHandle(ref, () => ({
        setView(view) {
            const s = sceneRef.current;
            if (!s.camera || !s.controls) return;
            const d = s.distance || 3;
            const targets = {
                top: [0, d, 0.0001],
                bottom: [0, -d, 0.0001],
                left: [-d, 0, 0],
                right: [d, 0, 0],
                front: [0, 0, d],
                back: [0, 0, -d],
                iso: [d * 0.72, d * 0.55, d * 0.72],
            };
            const pos = targets[view] || targets.iso;
            s.clearSelection && s.clearSelection();
            s.animateTo(pos, [0, 0, 0]);
        },
        setAutoRotate(value) {
            const s = sceneRef.current;
            if (s.controls) s.controls.autoRotate = value;
        },
        setWireframe(value) {
            const s = sceneRef.current;
            if (!s.model) return;
            s.model.traverse((child) => {
                if (child.isMesh) child.material.wireframe = value;
            });
        },
        zoomBy(factor) {
            const s = sceneRef.current;
            if (!s.camera || !s.controls) return;
            const dir = s.camera.position.clone().sub(s.controls.target).normalize();
            const currentDist = s.camera.position.distanceTo(s.controls.target);
            const newDist = THREE.MathUtils.clamp(currentDist * factor, 0.5, 12);
            const end = s.controls.target.clone().add(dir.multiplyScalar(newDist));
            s.animateTo(end.toArray(), s.controls.target.toArray());
        },
        focusPart(name) {
            sceneRef.current.selectByName && sceneRef.current.selectByName(name);
        },
        clearSelection() {
            sceneRef.current.clearSelection && sceneRef.current.clearSelection();
        },
    }));

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        let width = mount.clientWidth || 600;
        let height = mount.clientHeight || 500;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.01, 100);
        camera.position.set(2.4, 1.8, 2.4);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        mount.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const keyLight = new THREE.DirectionalLight(0x60a5fa, 1.5);
        keyLight.position.set(3, 5, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x2563eb, 0.8);
        rimLight.position.set(-4, -2, -3);
        scene.add(rimLight);

        const grid = new THREE.GridHelper(4, 20, 0x1e293b, 0x1e293b);
        grid.position.y = -0.75;
        grid.material.opacity = 0.4;
        grid.material.transparent = true;
        scene.add(grid);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.4;
        controls.minDistance = 0.4;
        controls.maxDistance = 10;

        // Tooltip element, updated imperatively (no re-render cost on mousemove)
        const tooltipEl = document.createElement('div');
        Object.assign(tooltipEl.style, {
            position: 'absolute', pointerEvents: 'none', zIndex: 6,
            background: 'rgba(15,23,42,0.95)', color: '#f8fafc',
            fontSize: '11px', fontWeight: '700', fontFamily: "'JetBrains Mono', monospace",
            padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(37,99,235,0.4)',
            transform: 'translate(-50%, -140%)', whiteSpace: 'nowrap', display: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        });
        mount.appendChild(tooltipEl);

        // Smooth camera + orbit-target transitions
        let animReq = null;
        const animateTo = (posArr, targetArr = [0, 0, 0]) => {
            if (animReq) cancelAnimationFrame(animReq);
            const startPos = camera.position.clone();
            const endPos = new THREE.Vector3(...posArr);
            const startTarget = controls.target.clone();
            const endTarget = new THREE.Vector3(...targetArr);
            const startTime = performance.now();
            const duration = 550;
            const wasAutoRotating = controls.autoRotate;
            controls.autoRotate = false;
            const step = (now) => {
                const t = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                camera.position.lerpVectors(startPos, endPos, eased);
                controls.target.lerpVectors(startTarget, endTarget, eased);
                if (t < 1) {
                    animReq = requestAnimationFrame(step);
                } else {
                    controls.autoRotate = wasAutoRotating;
                }
            };
            animReq = requestAnimationFrame(step);
        };

        // ── Hover / select state ──
        const raycaster = new THREE.Raycaster();
        const pointerNDC = new THREE.Vector2();
        let hoveredMesh = null;
        let selectedMesh = null;

        const setMeshTone = (mesh, mode) => {
            // mode: 'hover' | 'selected' | null
            const mat = mesh.material;
            if (!mat) return;
            if (mode === 'selected') {
                mat.emissive = SELECT_COLOR;
                mat.emissiveIntensity = 0.9;
            } else if (mode === 'hover') {
                mat.emissive = HOVER_COLOR;
                mat.emissiveIntensity = 0.6;
            } else {
                mat.emissive = new THREE.Color(0x000000);
                mat.emissiveIntensity = 0;
            }
        };

        const refreshTone = (mesh) => {
            if (!mesh) return;
            if (mesh === selectedMesh) setMeshTone(mesh, 'selected');
            else if (mesh === hoveredMesh) setMeshTone(mesh, 'hover');
            else setMeshTone(mesh, null);
        };

        const focusOnMesh = (mesh) => {
            const box = new THREE.Box3().setFromObject(mesh);
            const center = new THREE.Vector3();
            box.getCenter(center);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 0.25;
            const dist = maxDim * 3.4 + 0.5;
            const dir = new THREE.Vector3(0.6, 0.5, 0.6).normalize();
            const endPos = center.clone().add(dir.multiplyScalar(dist));
            animateTo(endPos.toArray(), center.toArray());
        };

        const selectMesh = (mesh) => {
            const prev = selectedMesh;
            selectedMesh = mesh;
            refreshTone(prev);
            refreshTone(mesh);
            if (mesh) {
                focusOnMesh(mesh);
                onSelectChange && onSelectChange(mesh.name);
            } else {
                onSelectChange && onSelectChange(null);
            }
        };

        const selectByName = (name) => {
            const s = sceneRef.current;
            if (!s.model) return;
            const target = s.model.children.find((c) => c.name === name);
            if (target) selectMesh(target);
        };

        const clearSelection = () => selectMesh(null);

        const getIntersect = (clientX, clientY) => {
            const s = sceneRef.current;
            if (!s.model) return null;
            const rect = renderer.domElement.getBoundingClientRect();
            pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointerNDC, camera);
            const hits = raycaster.intersectObjects(s.model.children, true);
            return hits.length ? hits[0].object : null;
        };

        const handlePointerMove = (e) => {
            const hit = getIntersect(e.clientX, e.clientY);
            if (hit !== hoveredMesh) {
                const prev = hoveredMesh;
                hoveredMesh = hit;
                refreshTone(prev);
                refreshTone(hoveredMesh);
                onHoverChange && onHoverChange(hoveredMesh ? hoveredMesh.name : null);
            }
            if (hoveredMesh) {
                const rect = mount.getBoundingClientRect();
                tooltipEl.style.left = `${e.clientX - rect.left}px`;
                tooltipEl.style.top = `${e.clientY - rect.top}px`;
                tooltipEl.textContent = humanizePartName(hoveredMesh.name);
                tooltipEl.style.display = 'block';
                renderer.domElement.style.cursor = 'pointer';
            } else {
                tooltipEl.style.display = 'none';
                renderer.domElement.style.cursor = 'grab';
            }
        };

        const handlePointerLeave = () => {
            if (hoveredMesh) {
                const prev = hoveredMesh;
                hoveredMesh = null;
                refreshTone(prev);
                onHoverChange && onHoverChange(null);
            }
            tooltipEl.style.display = 'none';
        };

        const handleClick = (e) => {
            const hit = getIntersect(e.clientX, e.clientY);
            if (hit && hit === selectedMesh) {
                selectMesh(null);
            } else if (hit) {
                selectMesh(hit);
            } else {
                selectMesh(null);
            }
        };

        renderer.domElement.addEventListener('pointermove', handlePointerMove);
        renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
        renderer.domElement.addEventListener('click', handleClick);

        sceneRef.current = {
            camera, controls, scene, distance: 3, animateTo,
            selectByName, clearSelection,
        };

        let model = null;
        new GLTFLoader().load(
            modelUrl,
            (gltf) => {
                model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const size = new THREE.Vector3();
                box.getSize(size);
                const center = new THREE.Vector3();
                box.getCenter(center);
                model.position.sub(center);
                const maxDim = Math.max(size.x, size.y, size.z) || 1;
                const scale = 1.5 / maxDim;
                model.scale.setScalar(scale);

                model.traverse((child) => {
                    if (child.isMesh) {
                        child.material = new THREE.MeshStandardMaterial({
                            color: 0x9ca3af,
                            metalness: 0.85,
                            roughness: 0.28,
                            emissive: 0x000000,
                            emissiveIntensity: 0,
                        });
                    }
                });

                scene.add(model);
                const dist = 3.2;
                sceneRef.current.model = model;
                sceneRef.current.distance = dist;
                camera.position.set(dist * 0.72, dist * 0.55, dist * 0.72);
                setStatus('ready');
                onLoaded && onLoaded();

                const partNames = model.children.filter((c) => c.isMesh).map((c) => c.name);
                onPartsDetected && onPartsDetected(partNames);
            },
            undefined,
            () => setStatus('error')
        );

        let frameId;
        const loop = () => {
            frameId = requestAnimationFrame(loop);
            controls.update();
            renderer.render(scene, camera);
        };
        loop();

        const handleResize = () => {
            width = mount.clientWidth || width;
            height = mount.clientHeight || height;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        };
        window.addEventListener('resize', handleResize);
        const ro = new ResizeObserver(handleResize);
        ro.observe(mount);

        return () => {
            cancelAnimationFrame(frameId);
            if (animReq) cancelAnimationFrame(animReq);
            window.removeEventListener('resize', handleResize);
            ro.disconnect();
            renderer.domElement.removeEventListener('pointermove', handlePointerMove);
            renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
            renderer.domElement.removeEventListener('click', handleClick);
            controls.dispose();
            renderer.dispose();
            if (model) {
                model.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry?.dispose();
                        child.material?.dispose();
                    }
                });
            }
            if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
            if (mount.contains(tooltipEl)) mount.removeChild(tooltipEl);
        };
    }, [modelUrl]);

    return (
        <div ref={mountRef} style={{ position: 'absolute', inset: 0 }}>
            {status === 'loading' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>
                    Loading 3D model...
                </div>
            )}
            {status === 'error' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#f97316', fontFamily: "'JetBrains Mono', monospace", padding: '0 24px', textAlign: 'center' }}>
                    Could not load model. Check that {modelUrl} is served from /public.
                </div>
            )}
        </div>
    );
});

// ── D-pad style view control ──────────────────────────────────────────────────
function ViewDPad({ onSelect, active }) {
    const Btn = ({ view, icon, gridArea, label }) => (
        <button
            className={`view-btn${active === view ? ' active' : ''}`}
            onClick={() => onSelect(view)}
            title={label}
            style={{
                gridArea, display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '44px', height: '44px', borderRadius: '10px',
                background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)',
                color: '#cbd5e1', cursor: 'pointer',
            }}
        >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{icon}</span>
        </button>
    );

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateAreas: `"tl top tr" "left center right" "bl bottom br"`,
                gridTemplateColumns: '44px 44px 44px',
                gridTemplateRows: '44px 44px 44px',
                gap: '6px',
                justifyContent: 'center',
            }}
        >
            <Btn view="top" icon="keyboard_arrow_up" gridArea="top" label="Top view" />
            <Btn view="left" icon="keyboard_arrow_left" gridArea="left" label="Left view" />
            <Btn view="iso" icon="crop_free" gridArea="center" label="Reset / Isometric" />
            <Btn view="right" icon="keyboard_arrow_right" gridArea="right" label="Right view" />
            <Btn view="bottom" icon="keyboard_arrow_down" gridArea="bottom" label="Bottom view" />
        </div>
    );
}

// ── Toggle switch ─────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, activeColor = '#2563eb' }) {
    return (
        <div
            className="toggle-track"
            onClick={() => onChange(!checked)}
            style={{ background: checked ? activeColor : '#334155' }}
        >
            <div className="toggle-thumb" style={{ transform: checked ? 'translateX(18px)' : 'translateX(0)' }} />
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AssetModelDetail({ auth, asset = DEFAULT_ASSET }) {
    const viewportRef = useRef(null);
    const [activeView, setActiveView] = useState('iso');
    const [autoRotate, setAutoRotate] = useState(true);
    const [wireframe, setWireframe] = useState(false);
    const [modelReady, setModelReady] = useState(false);
    const [parts, setParts] = useState([]);
    const [hoveredPart, setHoveredPart] = useState(null);
    const [selectedPart, setSelectedPart] = useState(null);

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const handleView = (view) => {
        setActiveView(view);
        setSelectedPart(null);
        viewportRef.current?.setView(view);
    };

    const handleAutoRotate = (value) => {
        setAutoRotate(value);
        viewportRef.current?.setAutoRotate(value);
    };

    const handleWireframe = (value) => {
        setWireframe(value);
        viewportRef.current?.setWireframe(value);
    };

    const zoom = (factor) => viewportRef.current?.zoomBy(factor);

    const handlePartClick = (name) => {
        if (selectedPart === name) {
            viewportRef.current?.clearSelection();
        } else {
            viewportRef.current?.focusPart(name);
        }
    };

    return (
        <>
            <Head title={`${asset.name} | 3D Model Detail`} />
            <style>{GLOBAL_CSS}</style>

            <div style={S.root}>
                <Sidebar onLogout={handleLogout} />

                <main style={S.main}>
                    {/* Header */}
                    <header className="header-slide" style={S.header}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <button
                                onClick={() => router.visit('/assets')}
                                style={{ ...S.iconBtn, display: 'flex', alignItems: 'center', gap: '4px', color: '#cbd5e1' }}
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
                                <span style={{ fontSize: '12px', fontWeight: 600 }}>Assets</span>
                            </button>
                            <div style={{ width: '1px', height: '24px', background: 'rgba(51,65,85,0.3)' }} />
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <h1 style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>{asset.name}</h1>
                                    <span style={{ fontSize: '9px', color: '#60a5fa', background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: '4px', padding: '1px 6px', fontWeight: 700, textTransform: 'uppercase' }}>{asset.type}</span>
                                </div>
                                <span style={{ fontSize: '10px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>ID: #{asset.id}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: asset.statusColor }}>
                                <span className="pulse-blue" style={{ width: '7px', height: '7px', borderRadius: '50%', background: asset.statusColor, display: 'inline-block' }} />
                                <span style={{ fontSize: '11px', fontWeight: 700 }}>{asset.status}</span>
                            </div>
                            <div style={{ width: '1px', height: '24px', background: 'rgba(51,65,85,0.3)' }} />
                            <LiveClock />
                        </div>
                    </header>

                    {/* Body */}
                    <div className="dash-scroll" style={S.content}>
                        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>

                            {/* Viewport panel */}
                            <div className="panel-anim" style={{ ...S.card, height: '600px', position: 'relative' }}>
                                <ModelViewport
                                    ref={viewportRef}
                                    modelUrl={asset.modelUrl}
                                    onLoaded={() => setModelReady(true)}
                                    onPartsDetected={setParts}
                                    onHoverChange={setHoveredPart}
                                    onSelectChange={setSelectedPart}
                                />

                                {/* Zoom controls, bottom-right of viewport */}
                                <div style={{ position: 'absolute', bottom: '16px', right: '16px', display: 'flex', flexDirection: 'column', gap: '6px', zIndex: 5 }}>
                                    <button className="zoom-btn" onClick={() => zoom(0.8)} style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(51,65,85,0.5)', color: '#f8fafc', cursor: 'pointer' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
                                    </button>
                                    <button className="zoom-btn" onClick={() => zoom(1.25)} style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(51,65,85,0.5)', color: '#f8fafc', cursor: 'pointer' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>remove</span>
                                    </button>
                                </div>

                                {/* Hint */}
                                <div style={{ position: 'absolute', top: '16px', left: '16px', fontSize: '10px', color: '#64748b', background: 'rgba(15,23,42,0.7)', padding: '4px 10px', borderRadius: '9999px', border: '1px solid rgba(51,65,85,0.4)', zIndex: 5 }}>
                                    Drag to rotate · Scroll to zoom · Click a part to focus
                                </div>

                                {/* Selected part badge */}
                                {selectedPart && (
                                    <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', fontWeight: 700, color: '#fbbf24', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', padding: '4px 10px', borderRadius: '9999px', zIndex: 5 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>ads_click</span>
                                        {humanizePartName(selectedPart)}
                                        <button
                                            onClick={() => viewportRef.current?.clearSelection()}
                                            style={{ background: 'none', border: 'none', color: '#fbbf24', cursor: 'pointer', display: 'flex', padding: 0 }}
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>close</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Side control panel */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                                {/* View controls */}
                                <div className="panel-anim" style={{ ...S.card, padding: '18px', animationDelay: '0.1s' }}>
                                    <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>View Angle</h3>
                                    <ViewDPad onSelect={handleView} active={activeView} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '14px' }}>
                                        {[
                                            { view: 'front', icon: 'crop_landscape', label: 'Front' },
                                            { view: 'back', icon: 'flip_to_back', label: 'Back' },
                                        ].map(({ view, icon, label }) => (
                                            <button
                                                key={view}
                                                className={`view-btn${activeView === view ? ' active' : ''}`}
                                                onClick={() => handleView(view)}
                                                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: '8px', background: '#0f172a', border: '1px solid rgba(51,65,85,0.5)', borderRadius: '8px', color: '#cbd5e1', cursor: 'pointer' }}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{icon}</span>
                                                <span style={{ fontSize: '9px', fontWeight: 600 }}>{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Components */}
                                <div className="panel-anim" style={{ ...S.card, padding: '18px', animationDelay: '0.14s' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Components</h3>
                                        <span style={{ fontSize: '10px', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{parts.length}</span>
                                    </div>
                                    <p style={{ fontSize: '10px', color: '#64748b', marginBottom: '10px' }}>
                                        Hover a part in the 3D view, or click a row to focus it.
                                    </p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '180px', overflowY: 'auto' }} className="dash-scroll">
                                        {parts.length === 0 && (
                                            <span style={{ fontSize: '11px', color: '#475569', fontStyle: 'italic' }}>Loading parts…</span>
                                        )}
                                        {parts.map((name) => {
                                            const isSelected = selectedPart === name;
                                            const isHovered = hoveredPart === name && !isSelected;
                                            return (
                                                <button
                                                    key={name}
                                                    onClick={() => handlePartClick(name)}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: '8px',
                                                        padding: '7px 10px', borderRadius: '7px', textAlign: 'left',
                                                        border: `1px solid ${isSelected ? '#f59e0b' : isHovered ? 'rgba(37,99,235,0.5)' : 'rgba(51,65,85,0.3)'}`,
                                                        background: isSelected ? 'rgba(245,158,11,0.1)' : isHovered ? 'rgba(37,99,235,0.1)' : 'transparent',
                                                        color: isSelected ? '#fbbf24' : isHovered ? '#93c5fd' : '#cbd5e1',
                                                        cursor: 'pointer', fontSize: '11px', fontWeight: 600,
                                                        transition: 'all 0.15s',
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0,
                                                            background: isSelected ? '#f59e0b' : isHovered ? '#2563eb' : '#475569',
                                                        }}
                                                    />
                                                    {humanizePartName(name)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Display options */}
                                <div className="panel-anim" style={{ ...S.card, padding: '18px', animationDelay: '0.18s' }}>
                                    <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>Display Options</h3>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <span style={{ fontSize: '12px', color: '#e2e8f0' }}>Auto-rotate</span>
                                        <Toggle checked={autoRotate} onChange={handleAutoRotate} />
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '12px', color: '#e2e8f0' }}>Wireframe</span>
                                        <Toggle checked={wireframe} onChange={handleWireframe} activeColor="#f97316" />
                                    </div>
                                </div>

                                {/* Specs */}
                                <div className="panel-anim" style={{ ...S.card, padding: '18px', animationDelay: '0.26s' }}>
                                    <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>Specifications</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {asset.specs.map((s) => (
                                            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ fontSize: '12px', color: '#64748b' }}>{s.label}</span>
                                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>{s.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
