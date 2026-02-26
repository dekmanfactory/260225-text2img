"use client";

import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export function GeminiConfig() {
    const [apiKey, setApiKey] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // Load existing config on mount
        const savedKey = localStorage.getItem("gemini_api_key");
        if (savedKey) {
            setApiKey(savedKey);
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem("gemini_api_key", apiKey);
        setIsOpen(false);
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <button className="pointer-events-auto flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-[20px] shadow-lg transition-all focus:outline-none">
                    {/* Blue pulsing dot */}
                    <div className="relative flex h-2.5 w-2.5 items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </div>

                    <span className="font-medium text-sm ml-1">Gemini API Key</span>
                    <Settings className="w-4 h-4 ml-1 text-white/70 hover:text-white transition-colors" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                align="end"
                className="w-80 bg-[#1e1e1e]/95 backdrop-blur-xl border-white/10 text-white shadow-2xl rounded-xl p-4 mt-2"
            >
                <div className="flex flex-col gap-4">
                    <div className="space-y-2">
                        <h4 className="font-semibold leading-none text-white">Gemini API Key</h4>
                        <p className="text-sm text-white/50">
                            Enter your Google AI Studio API key to generate images. Your key is stored locally in your browser.
                        </p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <input
                            type="password"
                            placeholder="AIzaSy..."
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
                        />
                        <button
                            onClick={handleSave}
                            className="w-full bg-white text-black hover:bg-white/90 font-semibold py-2 rounded-lg text-sm transition-colors"
                        >
                            Save Key
                        </button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
