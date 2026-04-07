import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  BookOpen, 
  Users, 
  Upload, 
  CheckSquare,
  Settings, 
  LogOut,
  Sparkles,
  User,
  Zap,
  Award
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function Sidebar() {
  const location = useLocation();
  const { user, logout, isProfessor } = useAuth();

  const studentItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: MessageSquare, label: 'AI Chat', path: '/chat' },
    { icon: BookOpen, label: 'Courses', path: '/courses' },
    { icon: CheckSquare, label: 'Assignments', path: '/assignments' },
    { icon: Award, label: 'Leaderboard', path: '/leaderboard' },
    { icon: Zap, label: 'Recs', path: '/recommendations' },
  ];

  const professorItems = [
    { icon: LayoutDashboard, label: 'Console', path: '/professor' },
    { icon: MessageSquare, label: 'AI Support', path: '/chat' },
    { icon: BookOpen, label: 'Registry', path: '/professor/courses' },
    { icon: Users, label: 'Intelligence', path: '/professor/students' },
    { icon: Upload, label: 'Ingest', path: '/upload' },
    { icon: CheckSquare, label: 'Analysis', path: '/professor/submissions' },
    { icon: Award, label: 'Impact', path: '/leaderboard' },
  ];

  const currentItems = isProfessor ? professorItems : studentItems;

  return (
    <aside className="w-[88px] bg-white border-r border-slate-100 min-h-screen flex flex-col items-center py-8 sticky top-0 z-50">
      {/* Dynamic Logo */}
      <Link to={isProfessor ? "/professor" : "/dashboard"} className="mb-10 relative">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200/50 group"
        >
          <Sparkles className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
        </motion.div>
        {isProfessor && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
        )}
      </Link>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-3">
        {currentItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              title={item.label}
              className="relative px-4"
            >
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  'w-14 h-14 flex flex-col items-center justify-center rounded-2xl transition-all duration-300 group relative',
                  isActive
                    ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100'
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5",
                  isActive ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"
                )} />
                <span className="text-[9px] font-black uppercase tracking-tighter mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.label}
                </span>
                
                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="absolute -right-4 w-1 h-8 bg-blue-600 rounded-l-full shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Control Surface */}
      <div className="mt-auto flex flex-col items-center gap-2 px-4 pb-4">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          title="Settings" 
          className="w-12 h-12 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-all"
        >
          <Settings className="w-5 h-5" />
        </motion.button>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          onClick={logout}
          title="Sign out"
          className="w-12 h-12 flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
        </motion.button>
        
        <div className="h-px w-8 bg-slate-100 my-2" />

        {/* User Intelligence Core */}
        <Link to="/profile" className="relative group">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-12 h-12 rounded-2xl overflow-hidden ring-2 ring-white shadow-xl shadow-slate-200/50 group-hover:ring-blue-100 transition-all border-2 border-transparent"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                <User className="w-5 h-5 text-slate-400" />
              </div>
            )}
          </motion.div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center shadow-sm">
            <div className="w-1 h-1 bg-white rounded-full animate-pulse" />
          </div>
        </Link>
      </div>
    </aside>
  );
}
