"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowUp, Loader2, ImageIcon, Paperclip, X, FolderOpen, Palette, ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/auth-context";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_ATTACHMENTS = 10;
const MAX_STYLE_IMAGES = 3;

const ASPECT_RATIOS = [
    { value: "1:1", label: "1:1", desc: "Square" },
    { value: "16:9", label: "16:9", desc: "Landscape" },
    { value: "9:16", label: "9:16", desc: "Portrait" },
    { value: "4:3", label: "4:3", desc: "Standard" },
    { value: "3:4", label: "3:4", desc: "Tall" },
    { value: "free", label: "Free", desc: "AI decides" },
] as const;

interface AttachedImage {
    preview: string;
    base64: string;
    mimeType: string;
}

interface ThumbnailEntry {
    id: string;
    prompt: string;
    image_url: string;
    created_at: string;
}

export function PromptArea() {
    const [prompt, setPrompt] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatingProgress, setGeneratingProgress] = useState("");
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [attachedImages, setAttachedImages] = useState<AttachedImage[]>([]);
    const [styleImages, setStyleImages] = useState<AttachedImage[]>([]);
    const [showRefPopover, setShowRefPopover] = useState(false);
    const [refImages, setRefImages] = useState<ThumbnailEntry[]>([]);
    const [refLoading, setRefLoading] = useState(false);
    const [aspectRatio, setAspectRatio] = useState("1:1");
    const [showAspectMenu, setShowAspectMenu] = useState(false);
    const aspectBtnRef = useRef<HTMLButtonElement>(null);
    const aspectMenuRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const styleFileInputRef = useRef<HTMLInputElement>(null);
    const refBtnRef = useRef<HTMLButtonElement>(null);
    const refPopoverRef = useRef<HTMLDivElement>(null);

    const { user, signInWithGoogle } = useAuth();
    const supabase = createClient();
    const [showLoginModal, setShowLoginModal] = useState(false);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [prompt]);

    // Cleanup preview URLs on unmount
    useEffect(() => {
        return () => {
            attachedImages.forEach((img) => {
                if (img.preview.startsWith("blob:")) URL.revokeObjectURL(img.preview);
            });
            styleImages.forEach((img) => {
                if (img.preview.startsWith("blob:")) URL.revokeObjectURL(img.preview);
            });
        };
    }, []);

    // Close popovers on outside click
    useEffect(() => {
        if (!showRefPopover && !showAspectMenu) return;
        const handler = (e: MouseEvent) => {
            if (
                showRefPopover &&
                refPopoverRef.current && !refPopoverRef.current.contains(e.target as Node) &&
                refBtnRef.current && !refBtnRef.current.contains(e.target as Node)
            ) {
                setShowRefPopover(false);
            }
            if (
                showAspectMenu &&
                aspectMenuRef.current && !aspectMenuRef.current.contains(e.target as Node) &&
                aspectBtnRef.current && !aspectBtnRef.current.contains(e.target as Node)
            ) {
                setShowAspectMenu(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [showRefPopover, showAspectMenu]);

    // Fetch user's existing thumbnails for reference popover
    const fetchRefImages = useCallback(async () => {
        if (!user) return;
        setRefLoading(true);
        try {
            const { data, error } = await supabase
                .from("thumbnails")
                .select("id, prompt, image_url, created_at")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(20);
            if (error) throw error;
            setRefImages(data || []);
        } catch (err) {
            console.error("Failed to fetch reference images:", err);
        } finally {
            setRefLoading(false);
        }
    }, [user]);

    // Listen for new images so ref popover stays fresh
    useEffect(() => {
        const handler = () => fetchRefImages();
        window.addEventListener("image-generated", handler);
        return () => window.removeEventListener("image-generated", handler);
    }, [fetchRefImages]);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result as string;
                resolve(result.split(",")[1]);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const processFiles = async (files: File[]): Promise<AttachedImage[]> => {
        const result: AttachedImage[] = [];
        for (const file of files) {
            if (!file.type.startsWith("image/")) continue;
            if (file.size > MAX_FILE_SIZE) {
                alert(`"${file.name}" exceeds 5MB limit and was skipped.`);
                continue;
            }
            const base64 = await fileToBase64(file);
            result.push({
                preview: URL.createObjectURL(file),
                base64,
                mimeType: file.type,
            });
        }
        return result;
    };

    const addImages = (newImages: AttachedImage[]) => {
        setAttachedImages((prev) => {
            const remaining = MAX_ATTACHMENTS - prev.length;
            if (remaining <= 0) {
                alert(`Maximum ${MAX_ATTACHMENTS} images allowed.`);
                return prev;
            }
            const toAdd = newImages.slice(0, remaining);
            if (newImages.length > remaining) {
                alert(`Only ${remaining} more image(s) can be added. (max ${MAX_ATTACHMENTS})`);
            }
            return [...prev, ...toAdd];
        });
    };

    const addStyleImages = (newImages: AttachedImage[]) => {
        setStyleImages((prev) => {
            const remaining = MAX_STYLE_IMAGES - prev.length;
            if (remaining <= 0) {
                alert(`Maximum ${MAX_STYLE_IMAGES} style reference images allowed.`);
                return prev;
            }
            const toAdd = newImages.slice(0, remaining);
            if (newImages.length > remaining) {
                alert(`Only ${remaining} more style image(s) can be added. (max ${MAX_STYLE_IMAGES})`);
            }
            return [...prev, ...toAdd];
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        const images = await processFiles(files);
        addImages(images);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleStyleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        const images = await processFiles(files);
        addStyleImages(images);
        if (styleFileInputRef.current) styleFileInputRef.current.value = "";
    };

    const removeAttachment = (index: number) => {
        setAttachedImages((prev) => {
            if (prev[index].preview.startsWith("blob:")) URL.revokeObjectURL(prev[index].preview);
            return prev.filter((_, i) => i !== index);
        });
    };

    const removeStyleImage = (index: number) => {
        setStyleImages((prev) => {
            if (prev[index].preview.startsWith("blob:")) URL.revokeObjectURL(prev[index].preview);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handlePaste = async (e: React.ClipboardEvent) => {
        const items = Array.from(e.clipboardData.items);
        const imageItems = items.filter((item) => item.type.startsWith("image/"));
        if (imageItems.length === 0) return;

        e.preventDefault();
        const newImages: AttachedImage[] = [];
        for (const item of imageItems) {
            const file = item.getAsFile();
            if (!file) continue;
            if (file.size > MAX_FILE_SIZE) {
                alert(`Pasted image exceeds 5MB limit.`);
                continue;
            }
            const base64 = await fileToBase64(file);
            newImages.push({
                preview: URL.createObjectURL(file),
                base64,
                mimeType: file.type,
            });
        }
        addImages(newImages);
    };

    const handleRefSelect = async (img: ThumbnailEntry) => {
        try {
            const res = await fetch(img.image_url);
            const blob = await res.blob();
            if (blob.size > MAX_FILE_SIZE) {
                alert("This image exceeds 5MB limit.");
                return;
            }
            const base64 = await fileToBase64(new File([blob], "ref.png", { type: blob.type }));
            addImages([{
                preview: img.image_url,
                base64,
                mimeType: blob.type || "image/png",
            }]);
        } catch (err) {
            console.error("Failed to attach reference image:", err);
        }
    };

    const handleRefToggle = () => {
        const next = !showRefPopover;
        setShowRefPopover(next);
        if (next && refImages.length === 0) fetchRefImages();
    };

    // Single image generation call
    const generateOne = async (
        geminiApiKey: string,
        contentImage: AttachedImage | null,
        textPrompt: string,
    ): Promise<string> => {
        const parts: any[] = [];

        // Style reference
        if (styleImages.length > 0) {
            parts.push({ text: "[Style Reference] Apply the visual style, color palette, tone, and artistic feel of the following reference image(s) to the output:" });
            for (const img of styleImages) {
                parts.push({ inlineData: { mimeType: img.mimeType, data: img.base64 } });
            }
            parts.push({ text: "[End Style Reference] Now transform the following image using the style above:" });
        }

        // Content image
        if (contentImage) {
            parts.push({ inlineData: { mimeType: contentImage.mimeType, data: contentImage.base64 } });
        }

        if (textPrompt.trim()) {
            parts.push({ text: textPrompt });
        }

        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": geminiApiKey,
            },
            body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: {
                    responseModalities: ["TEXT", "IMAGE"],
                    ...(aspectRatio !== "free" && {
                        imageConfig: { aspectRatio }
                    })
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`API returned ${response.status}: ${errorData}`);
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(`API Error: ${data.error.message}`);
        }

        const resParts = data.candidates?.[0]?.content?.parts || [];
        const inlineData = resParts.find((p: any) => p.inlineData)?.inlineData;

        if (!inlineData) {
            const finishReason = data.candidates?.[0]?.finishReason;
            throw new Error(`No image data returned. ${finishReason ? `(Reason: ${finishReason})` : ''}`);
        }

        // Convert to blob and upload
        const resBlob = await fetch(`data:${inlineData.mimeType || "image/png"};base64,${inlineData.data}`);
        const blob = await resBlob.blob();

        const fileName = `${user!.id}/${Date.now()}.png`;
        const { error: uploadError } = await supabase.storage.from('images').upload(fileName, blob, {
            contentType: "image/png"
        });
        if (uploadError) throw uploadError;

        const { data: publicURLData } = supabase.storage.from('images').getPublicUrl(fileName);
        const publicUrl = publicURLData.publicUrl;

        const { error: dbError } = await supabase.from('thumbnails').insert({
            user_id: user!.id,
            prompt: textPrompt || "(style transfer)",
            image_url: publicUrl,
            storage_path: fileName,
        });
        if (dbError) throw dbError;

        return publicUrl;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!prompt.trim() && attachedImages.length === 0) || isGenerating) return;

        const geminiApiKey = localStorage.getItem("gemini_api_key");
        if (!geminiApiKey) {
            alert("Please configure your Gemini API Key in the top right menu.");
            return;
        }

        if (!user) {
            setShowLoginModal(true);
            return;
        }

        setIsGenerating(true);
        setGeneratedImages([]);
        setCurrentImageIndex(0);

        try {
            const hasStyle = styleImages.length > 0;
            const hasManyContent = attachedImages.length > 1;

            // If style + multiple content images: generate each separately
            if (hasStyle && hasManyContent) {
                const results: string[] = [];
                for (let i = 0; i < attachedImages.length; i++) {
                    setGeneratingProgress(`${i + 1} / ${attachedImages.length}`);
                    const url = await generateOne(geminiApiKey, attachedImages[i], prompt);
                    results.push(url);
                    // Show results as they come in
                    setGeneratedImages([...results]);
                    setCurrentImageIndex(results.length - 1);
                }
                setGeneratingProgress("");
            } else {
                // Single call: no style or single content
                if (attachedImages.length === 0) {
                    setGeneratingProgress("");
                    const url = await generateOne(geminiApiKey, null, prompt);
                    setGeneratedImages([url]);
                } else if (attachedImages.length === 1) {
                    setGeneratingProgress("");
                    const url = await generateOne(geminiApiKey, attachedImages[0], prompt);
                    setGeneratedImages([url]);
                } else {
                    // Multiple content but no style: also generate each separately
                    const results: string[] = [];
                    for (let i = 0; i < attachedImages.length; i++) {
                        setGeneratingProgress(`${i + 1} / ${attachedImages.length}`);
                        const url = await generateOne(geminiApiKey, attachedImages[i], prompt);
                        results.push(url);
                        setGeneratedImages([...results]);
                        setCurrentImageIndex(results.length - 1);
                    }
                    setGeneratingProgress("");
                }
            }

            setPrompt("");
            attachedImages.forEach((img) => {
                if (img.preview.startsWith("blob:")) URL.revokeObjectURL(img.preview);
            });
            setAttachedImages([]);
            setCurrentImageIndex(0);

            window.dispatchEvent(new Event("image-generated"));

        } catch (error: any) {
            console.error("Error generating image:", error);
            alert(`Generation Failed: ${error.message}`);
        } finally {
            setIsGenerating(false);
            setGeneratingProgress("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as unknown as React.FormEvent);
        }
    };

    const hasContent = prompt.trim() || attachedImages.length > 0;

    return (
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            {generatedImages.length === 0 && !isGenerating ? (
                <div className="mb-10" />
            ) : generatedImages.length > 0 ? (
                <div className="w-full max-w-2xl mb-8 mt-4 relative">
                    {/* Image display */}
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-[#1e1e1e] border border-white/10 animate-in fade-in zoom-in-95 duration-500 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={generatedImages[currentImageIndex]}
                            alt="Generated"
                            className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <p className="text-white text-sm font-medium">✨ Image Generated Successfully!</p>
                        </div>
                    </div>

                    {/* Navigation for multiple images */}
                    {generatedImages.length > 1 && (
                        <>
                            <button
                                onClick={() => setCurrentImageIndex((prev) => Math.max(0, prev - 1))}
                                disabled={currentImageIndex === 0}
                                className={`absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 border border-white/10 transition-all duration-200 ${currentImageIndex === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-black/70 hover:scale-110"}`}
                            >
                                <ChevronLeft className="w-5 h-5 text-white" />
                            </button>
                            <button
                                onClick={() => setCurrentImageIndex((prev) => Math.min(generatedImages.length - 1, prev + 1))}
                                disabled={currentImageIndex === generatedImages.length - 1}
                                className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 border border-white/10 transition-all duration-200 ${currentImageIndex === generatedImages.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-black/70 hover:scale-110"}`}
                            >
                                <ChevronRight className="w-5 h-5 text-white" />
                            </button>

                            {/* Dot indicators */}
                            <div className="flex justify-center gap-1.5 mt-3">
                                {generatedImages.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentImageIndex(i)}
                                        className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentImageIndex ? "bg-white w-6" : "bg-white/30 hover:bg-white/50"}`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            ) : null}

            {/* Generating progress indicator */}
            {isGenerating && generatingProgress && (
                <div className="flex items-center gap-3 mb-6 text-white/50 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating {generatingProgress}...</span>
                </div>
            )}

            <div className="w-full relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-white/10 to-white/5 rounded-[32px] blur-xl opacity-50 group-hover:opacity-100 transition duration-700"></div>
                <form
                    onSubmit={handleSubmit}
                    className="relative flex flex-col bg-[#212121] rounded-[28px] border border-white/5 shadow-2xl transition-all focus-within:bg-[#2a2a2a] focus-within:ring-1 focus-within:ring-white/10"
                >
                    {/* Style reference images */}
                    {styleImages.length > 0 && (
                        <div className="flex gap-2 px-5 pt-4 items-center">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400/70 bg-purple-500/10 px-2 py-0.5 rounded-full flex-shrink-0">Style</span>
                            {styleImages.map((img, i) => (
                                <div key={`style-${i}`} className="relative group/sthumb w-14 h-14 rounded-xl overflow-hidden border border-purple-500/30 flex-shrink-0 ring-1 ring-purple-500/20">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img.preview} alt="Style ref" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeStyleImage(i)}
                                        className="absolute -top-1 -right-1 p-0.5 bg-black/70 rounded-full border border-purple-400/30 opacity-0 group-hover/sthumb:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3 text-white" />
                                    </button>
                                </div>
                            ))}
                            <span className="text-xs text-white/20">{styleImages.length}/{MAX_STYLE_IMAGES}</span>
                        </div>
                    )}

                    {/* Attached image previews */}
                    {attachedImages.length > 0 && (
                        <div className="flex gap-2 px-5 pt-3 flex-wrap items-center">
                            {attachedImages.map((img, i) => (
                                <div key={i} className="relative group/thumb w-16 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img.preview} alt="Attached" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeAttachment(i)}
                                        className="absolute -top-1 -right-1 p-0.5 bg-black/70 rounded-full border border-white/20 opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3 text-white" />
                                    </button>
                                </div>
                            ))}
                            <div className="flex items-center text-xs text-white/30 pl-1">
                                {attachedImages.length}/{MAX_ATTACHMENTS}
                            </div>
                        </div>
                    )}

                    <textarea
                        ref={textareaRef}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onPaste={handlePaste}
                        disabled={isGenerating}
                        placeholder={isGenerating ? "이미지를 생성하고 있습니다..." : "원하는 이미지를 설명해주세요..."}
                        className={`w-full max-h-[200px] bg-transparent text-white placeholder:text-white/40 resize-none outline-none p-5 pb-14 text-lg overflow-y-auto leading-relaxed ${isGenerating ? "opacity-50" : ""}`}
                        rows={1}
                    />

                    {/* Hidden file inputs */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <input
                        ref={styleFileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleStyleFileSelect}
                        className="hidden"
                    />

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 relative">
                            {/* Attach file button */}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isGenerating || attachedImages.length >= MAX_ATTACHMENTS}
                                className={`p-2 rounded-full transition-all duration-300 ${isGenerating || attachedImages.length >= MAX_ATTACHMENTS ? "opacity-30 cursor-not-allowed" : "hover:bg-white/10 text-white/40 hover:text-white/70"}`}
                                title="Attach image (max 5MB, up to 10)"
                            >
                                <Paperclip className="w-5 h-5" />
                            </button>

                            {/* Reference from gallery button */}
                            <button
                                ref={refBtnRef}
                                type="button"
                                onClick={handleRefToggle}
                                disabled={isGenerating || attachedImages.length >= MAX_ATTACHMENTS}
                                className={`p-2 rounded-full transition-all duration-300 ${isGenerating || attachedImages.length >= MAX_ATTACHMENTS ? "opacity-30 cursor-not-allowed" : "hover:bg-white/10 text-white/40 hover:text-white/70"}`}
                                title="Attach from gallery"
                            >
                                <FolderOpen className="w-5 h-5" />
                            </button>

                            {/* Style reference button */}
                            <button
                                type="button"
                                onClick={() => styleFileInputRef.current?.click()}
                                disabled={isGenerating || styleImages.length >= MAX_STYLE_IMAGES}
                                className={`p-2 rounded-full transition-all duration-300 ${isGenerating || styleImages.length >= MAX_STYLE_IMAGES ? "opacity-30 cursor-not-allowed" : "hover:bg-white/10 text-purple-400/60 hover:text-purple-300/90"}`}
                                title="Attach style reference (max 3)"
                            >
                                <Palette className="w-5 h-5" />
                            </button>

                            {/* Aspect ratio selector */}
                            <div className="relative">
                                <button
                                    ref={aspectBtnRef}
                                    type="button"
                                    onClick={() => setShowAspectMenu(!showAspectMenu)}
                                    disabled={isGenerating}
                                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-300 flex items-center gap-1.5 ${isGenerating ? "opacity-30 cursor-not-allowed" : "hover:bg-white/10 text-white/40 hover:text-white/70"}`}
                                    title="Aspect ratio"
                                >
                                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="3" width="20" height="18" rx="3" />
                                    </svg>
                                    <span>{aspectRatio === "free" ? "Free" : aspectRatio}</span>
                                </button>

                                {showAspectMenu && (
                                    <div
                                        ref={aspectMenuRef}
                                        className="absolute bottom-full left-0 mb-2 w-44 bg-[#1e1e1e]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200 z-50 py-1"
                                    >
                                        {ASPECT_RATIOS.map((r) => (
                                            <button
                                                key={r.value}
                                                type="button"
                                                onClick={() => { setAspectRatio(r.value); setShowAspectMenu(false); }}
                                                className={`w-full flex items-center justify-between px-3 py-2 text-sm transition-colors ${aspectRatio === r.value ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/[0.06] hover:text-white/90"}`}
                                            >
                                                <span className="font-medium">{r.label}</span>
                                                <span className="text-xs text-white/30">{r.desc}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Reference popover */}
                            {showRefPopover && (
                                <div
                                    ref={refPopoverRef}
                                    className="absolute bottom-full left-0 mb-2 w-72 max-h-80 bg-[#1e1e1e]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200 z-50"
                                >
                                    <div className="p-3 border-b border-white/[0.06]">
                                        <p className="text-xs font-medium text-white/50 uppercase tracking-wide">Select from gallery</p>
                                    </div>
                                    <div className="overflow-y-auto max-h-64 p-2 scrollbar-thin">
                                        {refLoading ? (
                                            <div className="grid grid-cols-3 gap-2">
                                                {Array.from({ length: 6 }).map((_, i) => (
                                                    <div key={i} className="aspect-square rounded-xl bg-white/[0.04] animate-pulse" />
                                                ))}
                                            </div>
                                        ) : refImages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-8 text-white/30">
                                                <ImageIcon className="w-6 h-6 mb-2 opacity-50" />
                                                <p className="text-xs">No images yet</p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-3 gap-2">
                                                {refImages.map((img) => (
                                                    <button
                                                        key={img.id}
                                                        type="button"
                                                        onClick={() => {
                                                            handleRefSelect(img);
                                                            setShowRefPopover(false);
                                                        }}
                                                        className="group/ref relative aspect-square rounded-xl overflow-hidden border border-white/[0.06] hover:border-white/25 transition-all duration-200 hover:scale-105"
                                                    >
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={img.image_url}
                                                            alt={img.prompt}
                                                            className="w-full h-full object-cover"
                                                            loading="lazy"
                                                        />
                                                        <div className="absolute inset-0 bg-black/0 group-hover/ref:bg-black/30 transition-colors duration-200 flex items-center justify-center">
                                                            <span className="text-white text-lg opacity-0 group-hover/ref:opacity-100 transition-opacity">+</span>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Submit button */}
                        <button
                            type="submit"
                            disabled={!hasContent || isGenerating}
                            className={`p-2 rounded-full transition-all duration-300 ${hasContent && !isGenerating
                                ? "bg-white text-black hover:scale-105 shadow-md shadow-white/20"
                                : "bg-white/10 text-white/30 cursor-not-allowed"
                                }`}
                        >
                            {isGenerating ? (
                                <Loader2 className="w-6 h-6 stroke-[2.5] animate-spin" />
                            ) : (
                                <ArrowUp className="w-6 h-6 stroke-[2.5]" />
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Feature descriptions */}
            {generatedImages.length === 0 && !isGenerating && (
                <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl">
                    {[
                        { icon: "📊", title: "일정표 시각화", desc: "텍스트 일정을 간트 차트/타임라인 이미지로 변환" },
                        { icon: "📝", title: "보고서 이미지화", desc: "텍스트 데이터를 시각적 표/차트로 생성" },
                        { icon: "🎨", title: "스타일 전이", desc: "참조 이미지의 디자인 스타일 적용" },
                        { icon: "📐", title: "다양한 비율", desc: "1:1, 16:9, 9:16, 4:3, 3:4 지원" },
                    ].map((f, i) => (
                        <div
                            key={i}
                            className="flex flex-col items-center text-center p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] transition-colors duration-300"
                        >
                            <span className="text-xl mb-2">{f.icon}</span>
                            <p className="text-xs font-medium text-white/70 mb-1">{f.title}</p>
                            <p className="text-[10px] text-white/30 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Login modal - shown when user tries to generate without login */}
            {showLoginModal && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowLoginModal(false)}
                >
                    <div
                        className="w-full max-w-sm mx-4 bg-[#1e1e1e]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl shadow-black/50 p-8 animate-in fade-in zoom-in-95 duration-300 relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent rounded-t-3xl pointer-events-none" />
                        <button
                            onClick={() => setShowLoginModal(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/15 transition-colors"
                        >
                            <X className="w-4 h-4 text-white/50" />
                        </button>
                        <div className="relative flex flex-col items-center text-center gap-6">
                            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                                <span className="text-2xl font-bold text-white">T</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-white mb-2">로그인이 필요합니다</h2>
                                <p className="text-sm text-white/50 leading-relaxed">
                                    이미지를 생성하려면 Google 계정으로 로그인해주세요
                                </p>
                            </div>
                            <button
                                onClick={() => { setShowLoginModal(false); signInWithGoogle(); }}
                                className="w-full h-12 flex items-center justify-center gap-3 bg-white text-black font-medium rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-white/10"
                            >
                                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                Google로 로그인
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
