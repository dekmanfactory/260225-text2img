import { Navbar } from "@/components/dashboard/navbar";
import { PromptArea } from "@/components/dashboard/prompt-area";
import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardPage() {
    return (
        <main className="min-h-screen bg-[#181818] relative text-white antialiased flex flex-col">
            {/* Check grid tile pattern */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.05]"
                style={{
                    backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
                    backgroundSize: '40px 40px',
                    backgroundPosition: 'center center'
                }}
            />

            <Navbar />

            <Sidebar />

            <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 w-full mt-10">
                <PromptArea />
            </div>
        </main>
    );
}
