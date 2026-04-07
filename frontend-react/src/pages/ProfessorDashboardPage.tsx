import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  FileText,
  Trophy,
  Upload,
  TrendingDown,
  TrendingUp,
  BookOpen,
  ArrowUpRight,
  GraduationCap,
  LayoutDashboard,
  Search,
  ChevronDown,
  MoreVertical,
  Star
} from 'lucide-react';
import { courseAPI, submissionAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

interface Course {
  id: number;
  name: string;
  description: string;
}

interface LeaderboardEntry {
  rank: number;
  username: string;
  avg_score: number;
  submissions: number;
}

export default function ProfessorDashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalSubmissions: 0,
    averageScore: 0,
    pendingReviews: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseList = await courseAPI.list();
        setCourses(courseList);
        if (courseList.length > 0) {
          setSelectedCourse(courseList[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!selectedCourse) return;
      setIsStatsLoading(true);
      try {
        const data = await submissionAPI.getLeaderboard(selectedCourse);
        setLeaderboard(data.leaderboard || []);
        
        const totalStudents = data.leaderboard?.length || 0;
        const totalSubmissions = data.leaderboard?.reduce((acc: number, e: LeaderboardEntry) => acc + e.submissions, 0) || 0;
        const avgScore = totalStudents > 0 
          ? data.leaderboard.reduce((acc: number, e: LeaderboardEntry) => acc + e.avg_score, 0) / totalStudents 
          : 0;
        
        setStats({
          totalStudents,
          totalSubmissions,
          averageScore: Math.round(avgScore),
          pendingReviews: 0
        });
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
      } finally {
        setIsStatsLoading(false);
      }
    };
    fetchLeaderboard();
  }, [selectedCourse]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="flex flex-col items-center gap-6">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full"
          />
          <p className="text-slate-400 font-medium animate-pulse">Syncing Professor Workspace...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Active Students',
      value: stats.totalStudents,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      trend: '+12%',
      trendUp: true
    },
    {
      label: 'New Submissions',
      value: stats.totalSubmissions,
      icon: FileText,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      trend: '+5%',
      trendUp: true
    },
    {
      label: 'Class Avg Score',
      value: `${stats.averageScore}%`,
      icon: GraduationCap,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      trend: '-2%',
      trendUp: false
    },
    {
      label: 'Live Courses',
      value: courses.length,
      icon: BookOpen,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      trend: '0',
      trendUp: true
    },
  ];

  return (
    <div className="max-w-[1600px] mx-auto p-8 space-y-10 min-h-screen">
      {/* Header with Floating Accents */}
      <div className="relative">
        <div className="absolute -top-10 -left-10 orb-glow bg-blue-400" />
        <div className="absolute top-20 right-20 orb-glow bg-purple-400 w-[200px] h-[200px]" />
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 mb-3"
            >
              <div className="p-2 bg-blue-600 rounded-lg text-white">
                <LayoutDashboard size={20} />
              </div>
              <span className="text-blue-600 font-bold tracking-tight text-sm uppercase">Overview Portal</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl font-extrabold text-slate-900 tracking-tight"
            >
              Academic <span className="gradient-text">Headquarters</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-500 text-lg mt-2 max-w-xl"
            >
              Welcome back, Professor <span className="text-slate-900 font-semibold">{user?.username}</span>. Here is the pulse of your active academic sessions.
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="p-2 text-slate-400">
              <BookOpen size={20} />
            </div>
            <select
              value={selectedCourse || ''}
              onChange={(e) => setSelectedCourse(Number(e.target.value))}
              className="bg-transparent border-none text-slate-900 font-bold focus:ring-0 cursor-pointer pr-10 appearance-none"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-6 pointer-events-none text-slate-400" size={18} />
          </motion.div>
        </div>
      </div>

      {/* Stats Pulse */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="premium-card p-6 flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-4 rounded-2xl group-hover:scale-110 transition-transform duration-500", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                stat.trendUp ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
              )}>
                {stat.trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-slate-500 font-medium text-sm">{stat.label}</p>
              <div className="flex items-end justify-between mt-1">
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter tabular-nums">
                  {isStatsLoading ? '---' : stat.value}
                </h2>
                <ArrowUpRight className="text-slate-200 group-hover:text-blue-500 transition-colors" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Primary Control Units */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Curriculum Upload', desc: 'Deploy new AI-ready materials', icon: Upload, to: '/upload', color: 'bg-blue-600' },
          { title: 'Review Submissions', desc: 'Grade and analyze student work', icon: FileText, to: '/professor/submissions', color: 'bg-purple-600' },
          { title: 'Academic Reports', desc: 'Generate overall performance metrics', icon: GraduationCap, to: '/professor/evaluations', color: 'bg-emerald-600' },
        ].map((action, i) => (
          <Link key={action.title} to={action.to}>
            <motion.div
              whileHover={{ y: -5 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="premium-card group cursor-pointer"
            >
              <div className="p-8 flex items-center gap-6">
                <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg", action.color)}>
                  <action.icon size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">{action.desc}</p>
                </div>
                <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-200 transition-all">
                  <ArrowUpRight size={18} className="text-slate-400 group-hover:text-blue-600" />
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        {/* Student Performance Ranking */}
        <div className="lg:col-span-8 premium-card p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                <Trophy size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Academic Honor Roll</h3>
                <p className="text-slate-500 text-sm font-medium">Top performing intelligence agents in {courses.find(c => c.id === selectedCourse)?.name}</p>
              </div>
            </div>
            <Link to="/leaderboard" className="btn-secondary text-sm">Full Ranks</Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-50">
                  <th className="pb-4 font-extrabold pl-4 w-16">Rank</th>
                  <th className="pb-4 font-extrabold">Student Entity</th>
                  <th className="pb-4 font-extrabold text-center">Engagement</th>
                  <th className="pb-4 font-extrabold text-right pr-4">Performance Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <AnimatePresence mode='wait'>
                  {leaderboard.length > 0 ? (
                    leaderboard.slice(0, 5).map((entry, i) => (
                      <motion.tr
                        key={entry.username}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ delay: i * 0.1 }}
                        className="group hover:bg-slate-50/50 transition-colors rounded-2xl"
                      >
                        <td className="py-4 pl-4">
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm",
                            i === 0 ? "bg-yellow-100 text-yellow-700 shadow-sm shadow-yellow-200" :
                            i === 1 ? "bg-slate-100 text-slate-700" :
                            i === 2 ? "bg-orange-50 text-orange-700" :
                            "text-slate-400"
                          )}>
                            #{entry.rank}
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-blue-700 font-bold uppercase overflow-hidden ring-2 ring-white shadow-sm">
                              {entry.username.charAt(0)}
                            </div>
                            <div>
                              <p className="text-slate-900 font-bold">{entry.username}</p>
                              <p className="text-xs text-slate-400">Student ID: #SC-{Math.floor(Math.random()*1000)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-center">
                          <span className="bg-slate-100 text-slate-600 font-bold px-3 py-1 rounded-full text-[10px] uppercase">
                            {entry.submissions} Cycles
                          </span>
                        </td>
                        <td className="py-4 text-right pr-4">
                          <div className="flex flex-col items-end">
                            <span className={cn(
                              "text-lg font-black tracking-tighter tabular-nums",
                              entry.avg_score >= 85 ? "text-emerald-600" :
                              entry.avg_score >= 70 ? "text-blue-600" :
                              "text-slate-900"
                            )}>
                              {entry.avg_score}%
                            </span>
                            <div className="w-24 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${entry.avg_score}%` }}
                                className={cn(
                                  "h-full rounded-full",
                                  entry.avg_score >= 85 ? "bg-emerald-500" : "bg-blue-500"
                                )}
                              />
                            </div>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                            <Users size={32} />
                          </div>
                          <p className="text-slate-400 font-medium tracking-tight">Intelligence matrix is currently empty.</p>
                          <p className="text-slate-300 text-xs">Awaiting first student mission submissions.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        {/* Course Registry */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="premium-card p-6 flex-1">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                  <BookOpen size={20} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Active Registry</h3>
              </div>
              <Link to="/upload" className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all">
                <Upload size={14} />
              </Link>
            </div>

            <div className="space-y-4">
              {courses.map((course) => (
                <motion.div
                  key={course.id}
                  whileHover={{ x: 5 }}
                  onClick={() => setSelectedCourse(course.id)}
                  className={cn(
                    "p-4 rounded-2xl border cursor-pointer transition-all relative overflow-hidden group",
                    selectedCourse === course.id
                      ? "bg-blue-50/50 border-blue-200 shadow-sm"
                      : "bg-white border-slate-100 hover:border-blue-100"
                  )}
                >
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm",
                        selectedCourse === course.id ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600"
                      )}>
                        {course.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm tracking-tight">{course.name}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">Verified Curriculum</p>
                      </div>
                    </div>
                    {selectedCourse === course.id && (
                      <div className="p-1 bg-blue-600 text-white rounded-full">
                        <Star size={10} fill="white" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quick Support / AI Toggle Card */}
          <div className="premium-card p-6 bg-slate-900">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500 text-white rounded-xl">
                <Search size={18} />
              </div>
              <h4 className="text-white font-bold tracking-tight">AI Professor Assist</h4>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Need to analyze specific student performance trends or generate complex course summaries? Use the AI Chat Terminal.
            </p>
            <Link to="/chat" className="flex items-center justify-center gap-2 w-full py-3 bg-white hover:bg-blue-50 text-slate-900 font-black rounded-xl text-xs transition-all tracking-tight cursor-pointer">
              Launch Agent Matrix <ChevronDown size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
