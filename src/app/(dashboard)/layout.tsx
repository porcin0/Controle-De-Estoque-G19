import Sidebar from "@/components/sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 ml-60 p-8 bg-gray-50 dark:bg-dark-bg min-h-screen transition-colors">
                {children}
            </main>
        </div>
    );
}
