import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '@/hooks/useAuth';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbfbfc]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-purple-100 border-t-purple-600 rounded-full animate-spin"></div>
          <p className="text-gray-400 font-medium animate-pulse">Initializing AcadAI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-[#fbfbfc] overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 bg-white">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
