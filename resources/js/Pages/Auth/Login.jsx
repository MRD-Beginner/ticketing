import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const handleIconFocus = (e) => {
        const icon = e.currentTarget.parentElement.querySelector('.field-icon');
        if (icon) icon.style.color = '#004ac6';
    };

    const handleIconBlur = (e) => {
        const icon = e.currentTarget.parentElement.querySelector('.field-icon');
        if (icon) icon.style.color = '#64748b';
    };

    return (
        <>
            <Head title="Login | TechOps Enterprise" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono&display=swap');

                * { box-sizing: border-box; margin: 0; padding: 0; }

                .login-root {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    background-color: #0f172a;
                    color: #f8fafc;
                    font-family: 'Inter', sans-serif;
                }

                .glass-panel {
                    background: rgba(30, 41, 59, 0.7);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border: 1px solid rgba(51, 65, 85, 0.5);
                    border-radius: 0.75rem;
                    padding: 2rem;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }

                .lightning-glow {
                    filter: drop-shadow(0 0 8px rgba(37, 99, 235, 0.6));
                }

                .input-field {
                    width: 100%;
                    background: rgba(15, 23, 42, 0.5);
                    border: 1px solid #334155;
                    border-radius: 0.5rem;
                    padding: 12px 16px 12px 44px;
                    font-size: 14px;
                    line-height: 20px;
                    color: #f8fafc;
                    outline: none;
                    transition: border-color 0.2s, box-shadow 0.2s;
                    font-family: 'Inter', sans-serif;
                }

                .input-field::placeholder { color: #64748b; }

                .input-field:focus {
                    border-color: #004ac6;
                    box-shadow: 0 0 0 3px rgba(0, 74, 198, 0.15);
                }

                .input-field.error { border-color: #ba1a1a; }

                .input-wrapper { position: relative; }

                .field-icon {
                    position: absolute;
                    left: 14px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #64748b;
                    pointer-events: none;
                    transition: color 0.2s;
                    font-size: 20px;
                    line-height: 1;
                    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
                    user-select: none;
                }

                .btn-primary {
                    width: 100%;
                    background: #004ac6;
                    color: #ffffff;
                    padding: 12px 16px;
                    border-radius: 0.75rem;
                    font-size: 15px;
                    font-weight: 700;
                    border: none;
                    cursor: pointer;
                    transition: background 0.2s, transform 0.1s;
                    box-shadow: 0 4px 14px rgba(0, 74, 198, 0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    font-family: 'Inter', sans-serif;
                }

                .btn-primary:hover:not(:disabled) { background: #2563eb; }
                .btn-primary:active:not(:disabled) { transform: scale(0.98); }
                .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

                .btn-sso {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    border: 1px solid #334155;
                    background: transparent;
                    color: #f8fafc;
                    padding: 12px 16px;
                    border-radius: 0.75rem;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background 0.2s, transform 0.1s;
                    font-family: 'Inter', sans-serif;
                }

                .btn-sso:hover { background: rgba(51, 65, 85, 0.5); }
                .btn-sso:active { transform: scale(0.98); }

                .error-msg {
                    font-size: 12px;
                    color: #f87171;
                    margin-top: 4px;
                    padding-left: 4px;
                }

                .status-msg {
                    padding: 12px 16px;
                    border-radius: 0.5rem;
                    background: rgba(0, 74, 198, 0.15);
                    border: 1px solid rgba(0, 74, 198, 0.3);
                    font-size: 13px;
                    color: #b4c5ff;
                }

                .divider {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .divider-line {
                    flex-grow: 1;
                    border: none;
                    border-top: 1px solid #334155;
                    margin: 0;
                }

                .divider-text {
                    font-size: 12px;
                    font-weight: 600;
                    color: #64748b;
                    flex-shrink: 0;
                }

                .footer-link {
                    font-size: 13px;
                    color: #94a3b8;
                    text-decoration: none;
                    transition: color 0.2s;
                }

                .footer-link:hover {
                    color: #004ac6;
                    text-decoration: underline;
                }

                .forgot-link {
                    font-size: 13px;
                    color: #004ac6;
                    text-decoration: none;
                }

                .forgot-link:hover { text-decoration: underline; }

                .blob-1 {
                    position: absolute;
                    top: -10%;
                    left: -10%;
                    width: 40%;
                    height: 40%;
                    background: rgba(0, 74, 198, 0.10);
                    filter: blur(120px);
                    border-radius: 9999px;
                    pointer-events: none;
                }

                .blob-2 {
                    position: absolute;
                    bottom: -10%;
                    right: -10%;
                    width: 40%;
                    height: 40%;
                    background: rgba(148, 55, 0, 0.10);
                    filter: blur(120px);
                    border-radius: 9999px;
                    pointer-events: none;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .spinner {
                    width: 18px;
                    height: 18px;
                    animation: spin 1s linear infinite;
                }

                @media (max-width: 480px) {
                    .glass-panel { padding: 1.5rem; }
                    .footer-inner { flex-direction: column; text-align: center; }
                }
            `}</style>

            <div className="login-root">

                {/* Main */}
                <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px', position: 'relative', overflow: 'hidden' }}>
                    <div className="blob-1" />
                    <div className="blob-2" />

                    <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>
                        <div className="glass-panel">

                            {/* Brand */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span
                                        className="material-symbols-outlined lightning-glow"
                                        style={{ fontSize: '32px', color: '#004ac6', fontVariationSettings: "'FILL' 1" }}
                                    >
                                        bolt
                                    </span>
                                    <h1 style={{ fontSize: '24px', lineHeight: '32px', fontWeight: '800', letterSpacing: '-0.01em', color: '#f8fafc' }}>
                                        TechOps
                                    </h1>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <h2 style={{ fontSize: '20px', lineHeight: '28px', fontWeight: '600', letterSpacing: '-0.01em', color: '#f8fafc' }}>
                                        Enterprise Login
                                    </h2>
                                    <p style={{ fontSize: '14px', lineHeight: '20px', color: '#94a3b8' }}>
                                        Access your IT management portal
                                    </p>
                                </div>
                            </div>

                            {/* Session status */}
                            {status && <div className="status-msg">{status}</div>}

                            {/* Form */}
                            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                                {/* Email */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label htmlFor="email" style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', paddingLeft: '4px' }}>
                                        Email Address
                                    </label>
                                    <div className="input-wrapper">
                                        <span className="field-icon material-symbols-outlined">mail</span>
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            value={data.email}
                                            placeholder="name@company.com"
                                            autoComplete="username"
                                            onChange={(e) => setData('email', e.target.value)}
                                            onFocus={handleIconFocus}
                                            onBlur={handleIconBlur}
                                            className={`input-field${errors.email ? ' error' : ''}`}
                                        />
                                    </div>
                                    {errors.email && <p className="error-msg">{errors.email}</p>}
                                </div>

                                {/* Password */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label htmlFor="password" style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', paddingLeft: '4px' }}>
                                        Password
                                    </label>
                                    <div className="input-wrapper">
                                        <span className="field-icon material-symbols-outlined">lock</span>
                                        <input
                                            id="password"
                                            type="password"
                                            name="password"
                                            value={data.password}
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                            onChange={(e) => setData('password', e.target.value)}
                                            onFocus={handleIconFocus}
                                            onBlur={handleIconBlur}
                                            className={`input-field${errors.password ? ' error' : ''}`}
                                        />
                                    </div>
                                    {errors.password && <p className="error-msg">{errors.password}</p>}
                                </div>

                                {/* Remember me + Forgot password */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px', paddingBottom: '4px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            style={{ width: '16px', height: '16px', accentColor: '#004ac6', cursor: 'pointer' }}
                                        />
                                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>Remember Me</span>
                                    </label>
                                    {canResetPassword && (
                                        <Link href={route('password.request')} className="forgot-link">
                                            Forgot Password?
                                        </Link>
                                    )}
                                </div>

                                {/* Submit */}
                                <button type="submit" disabled={processing} className="btn-primary">
                                    {processing && (
                                        <svg className="spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                        </svg>
                                    )}
                                    {processing ? 'Signing in...' : 'Sign In'}
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="divider">
                                <hr className="divider-line" />
                                <span className="divider-text">Or</span>
                                <hr className="divider-line" />
                            </div>

                            {/* Enterprise SSO */}
                            <button type="button" className="btn-sso">
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>vpn_lock</span>
                                Enterprise SSO
                            </button>

                        </div>
                    </div>
                </main>

                {/* Footer
                <footer style={{ width: '100%', background: '#1e293b', borderTop: '1px solid #334155', padding: '24px 32px' }}>
                    <div className="footer-inner" style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: '#f8fafc' }}>TechOps IT Solutions</span>
                            <span style={{ fontSize: '13px', color: '#94a3b8' }}>© 2024. All rights reserved.</span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                            {['Privacy Policy', 'Terms of Service', 'Security Compliance'].map((item) => (
                                <a key={item} href="#" className="footer-link">{item}</a>
                            ))}
                        </div>
                    </div>
                </footer> */}

            </div>
        </>
    );
}
