"use client";

import { useAuth } from "@/contexts/auth-context";

export function LoginOverlay() {
    const { user, isLoading, signInWithGoogle } = useAuth();

    // Don't show if logged in or still loading
    if (isLoading || user) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm mx-4 bg-[#1e1e1e]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl shadow-black/50 p-8 animate-in fade-in zoom-in-95 duration-300">
                {/* Glass highlight */}
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent rounded-t-3xl pointer-events-none" />

                <div className="relative flex flex-col items-center text-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">T</span>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-white mb-2">Welcome to text2img</h2>
                        <p className="text-sm text-white/50 leading-relaxed">
                            Sign in to start generating images with AI
                        </p>
                    </div>

                    <button
                        onClick={signInWithGoogle}
                        className="w-full h-12 flex items-center justify-center gap-3 bg-white text-black font-medium rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-white/10"
                    >
                        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Continue with Google
                    </button>

                    <p className="text-[11px] text-white/30 leading-relaxed">
                        By continuing, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </div>
            </div>
        </div>
    );
}
