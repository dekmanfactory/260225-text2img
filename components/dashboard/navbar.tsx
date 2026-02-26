"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, BookOpen } from "lucide-react";
import { GeminiConfig } from "./gemini-config";

export function Navbar() {
    const { user, signOut, signInWithGoogle } = useAuth();

    return (
        <div className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center pointer-events-none">
            {/* Left: Floating Logo */}
            <Link
                href="/dashboard"
                className="pointer-events-auto bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 text-white px-5 py-2.5 rounded-full font-semibold shadow-lg transition-all"
            >
                text2img
            </Link>

            {/* Right: Controls & Profile */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/guide"
                    target="_blank"
                    className="pointer-events-auto flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-[20px] shadow-lg transition-all text-sm font-medium"
                >
                    <BookOpen className="w-4 h-4 text-white/70" />
                    사용 가이드
                </Link>
                {user && <GeminiConfig />}

                {!user ? (
                    <div className="flex gap-3">
                        <button
                            onClick={signInWithGoogle}
                            className="pointer-events-auto bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-lg transition-all hover:scale-105"
                        >
                            Sign in
                        </button>
                        <button
                            onClick={signInWithGoogle}
                            className="pointer-events-auto bg-indigo-500/80 hover:bg-indigo-500 backdrop-blur-md border border-indigo-400/50 text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-lg transition-all hover:scale-105"
                        >
                            Sign up
                        </button>
                    </div>
                ) : (
                    <DropdownMenu>
                        <DropdownMenuTrigger className="pointer-events-auto outline-none">
                            <div className="w-10 h-10 flex items-center justify-center rounded-full border-2 border-white/20 overflow-hidden shadow-lg transition-transform hover:scale-105 bg-black/50">
                                {user.user_metadata?.avatar_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={user.user_metadata.avatar_url}
                                        alt="Avatar"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-white/80 font-bold bg-white/10">
                                        {user.email?.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 bg-[#1e1e1e] border-white/10 text-white rounded-xl shadow-2xl p-2 mt-2 pointer-events-auto">
                            <div className="px-2 py-2 mb-1 group-hover:bg-white/5 rounded-lg transition-colors">
                                <p className="text-sm font-medium text-white">{user.user_metadata?.full_name || "User"}</p>
                                <p className="text-xs text-white/50 truncate">{user.email}</p>
                            </div>
                            <div className="h-px bg-white/10 my-1 -mx-2" />
                            <DropdownMenuItem
                                onClick={signOut}
                                className="cursor-pointer text-red-400 focus:bg-white/5 focus:text-red-400 rounded-lg py-2 mt-1"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </div>
    );
}
