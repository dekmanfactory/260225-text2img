"use client";

import { useState, useEffect, useCallback } from "react";
import { X, PanelLeftOpen, ImageIcon, Download, Info } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/auth-context";

interface ThumbnailEntry {
    id: string;
    prompt: string;
    image_url: string;
    storage_path: string;
    created_at: string;
}

export function Sidebar() {
    const [isOpen, setIsOpen] = useState(true);
    const [images, setImages] = useState<ThumbnailEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<ThumbnailEntry | null>(null);
    const [showPrompt, setShowPrompt] = useState(false);

    const { user } = useAuth();
    const supabase = createClient();

    // Responsive: close sidebar on small screens by default
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 1024px)");
        setIsOpen(mq.matches);
        const handler = (e: MediaQueryListEvent) => setIsOpen(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    // Fetch images from Supabase
    const fetchImages = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from("thumbnails")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setImages(data || []);
        } catch (err) {
            console.error("Failed to fetch gallery images:", err);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchImages();
    }, [fetchImages]);

    // Listen for new image generation events from PromptArea
    useEffect(() => {
        const handler = () => fetchImages();
        window.addEventListener("image-generated", handler);
        return () => window.removeEventListener("image-generated", handler);
    }, [fetchImages]);

    // Close modal on Escape key
    useEffect(() => {
        if (!selectedImage) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedImage(null);
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [selectedImage]);

    const handleDownload = async (img: ThumbnailEntry, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const res = await fetch(img.image_url);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${img.prompt.slice(0, 30).replace(/[^a-zA-Z0-9가-힣]/g, "_")}.png`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Download failed:", err);
        }
    };

    return (
        <>
            {/* Toggle button - visible when sidebar is closed */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed left-4 top-1/2 -translate-y-1/2 z-40 p-2.5 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
                >
                    <PanelLeftOpen className="w-5 h-5 text-white/70" />
                </button>
            )}

            {/* Floating sidebar */}
            <div
                className={`
                    fixed left-4 top-24 bottom-4 z-30
                    transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                    ${isOpen ? "w-64 opacity-100 translate-x-0" : "w-0 opacity-0 -translate-x-8"}
                `}
            >
                <div className="relative h-full bg-[#202020]/80 backdrop-blur-xl border border-white/[0.1] rounded-3xl overflow-hidden shadow-2xl shadow-black/40">
                    {/* Liquid glass layers */}
                    <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/[0.07] to-transparent pointer-events-none rounded-t-3xl" />
                    <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-white/15 via-white/[0.02] to-white/15 pointer-events-none" />
                    <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/15 via-white/[0.02] to-white/15 pointer-events-none" />
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-1/3 left-1/3 w-28 h-28 bg-white/[0.02] rounded-full blur-2xl pointer-events-none" />

                    {/* Close button */}
                    <button
                        onClick={() => setIsOpen(false)}
                        className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/5 hover:bg-white/15 transition-colors duration-200"
                    >
                        <X className="w-3.5 h-3.5 text-white/50" />
                    </button>

                    {/* Scrollable image gallery */}
                    <div className="relative overflow-y-auto h-full p-3 pt-4 space-y-3 scrollbar-thin">
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="aspect-square rounded-2xl bg-white/[0.04] animate-pulse"
                                />
                            ))
                        ) : images.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-white/30">
                                <ImageIcon className="w-8 h-8 mb-3 opacity-50" />
                                <p className="text-sm font-medium">No images yet</p>
                                <p className="text-xs mt-1 text-white/20">Generate your first image!</p>
                            </div>
                        ) : (
                            images.map((img) => (
                                <div
                                    key={img.id}
                                    onClick={() => setSelectedImage(img)}
                                    className="group relative w-full rounded-2xl overflow-hidden border border-white/[0.06] hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-white/[0.05] cursor-pointer"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={img.image_url}
                                        alt={img.prompt}
                                        className="w-full h-auto block transition-transform duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    {/* Hover overlay with prompt + download */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
                                        <div className="flex justify-end">
                                            <button
                                                onClick={(e) => handleDownload(img, e)}
                                                className="p-2 rounded-full bg-black/50 hover:bg-black/70 border border-white/10 transition-colors duration-200"
                                            >
                                                <Download className="w-3.5 h-3.5 text-white/80" />
                                            </button>
                                        </div>
                                        <p className="text-xs text-white/90 line-clamp-2 font-medium leading-relaxed">
                                            {img.prompt}
                                        </p>
                                    </div>
                                    {/* Glass shine on hover */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Full-screen image preview modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => { setSelectedImage(null); setShowPrompt(false); }}
                >
                    <div
                        className="relative max-w-3xl w-[90vw] max-h-[85vh] rounded-3xl overflow-hidden border border-white/10 shadow-2xl animate-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={selectedImage.image_url}
                            alt={selectedImage.prompt}
                            className="w-full h-auto block max-h-[85vh] object-contain bg-black/50"
                        />
                        {/* Prompt overlay - only visible when toggled */}
                        {showPrompt && (
                            <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/90 via-black/60 to-transparent animate-in fade-in slide-in-from-bottom-2 duration-200">
                                <p className="text-sm text-white/90 font-medium leading-relaxed">
                                    {selectedImage.prompt}
                                </p>
                            </div>
                        )}
                        {/* Top buttons */}
                        <div className="absolute top-3 right-3 flex gap-2">
                            <button
                                onClick={() => setShowPrompt(!showPrompt)}
                                className={`p-2 rounded-full border border-white/10 transition-colors duration-200 ${showPrompt ? "bg-white/20" : "bg-black/50 hover:bg-black/70"}`}
                                title="프롬프트 보기"
                            >
                                <Info className="w-4 h-4 text-white/70" />
                            </button>
                            <button
                                onClick={(e) => handleDownload(selectedImage, e)}
                                className="p-2 rounded-full bg-black/50 hover:bg-black/70 border border-white/10 transition-colors duration-200"
                                title="다운로드"
                            >
                                <Download className="w-4 h-4 text-white/70" />
                            </button>
                            <button
                                onClick={() => { setSelectedImage(null); setShowPrompt(false); }}
                                className="p-2 rounded-full bg-black/50 hover:bg-black/70 border border-white/10 transition-colors duration-200"
                                title="닫기"
                            >
                                <X className="w-4 h-4 text-white/70" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
