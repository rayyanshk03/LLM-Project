import { useState, useEffect, useRef } from 'react';
import { 
  User, 
  FileText, 
  AlertCircle, 
  Sparkles, 
  Loader2, 
  Search, 
  UserPlus, 
  Plus, 
  ChevronDown, 
  Paperclip, 
  Globe, 
  BookOpen, 
  ArrowUp,
  Brain,
  Quote,
  Layout as LayoutIcon
} from 'lucide-react';
import { courseAPI, qaAPI } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  timestamp: Date;
}

interface Course {
  id: number;
  name: string;
  description: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [writingStyle, setWritingStyle] = useState('Academic');
  const [useCitations, setUseCitations] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [ollamaStatus, setOllamaStatus] = useState<{ 
    available: boolean; 
    models: string[]; 
    model_loaded?: boolean;
    active_model?: string;
  }>({ available: false, models: [] });
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const { user } = useAuth();

  const fetchCourses = async () => {
    try {
      const data = await courseAPI.list();
      setCourses(data);
      if (data.length > 0 && !selectedCourse) {
        setSelectedCourse(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    }
  };

  const checkStatus = async () => {
    try {
      const status = await qaAPI.status();
      setOllamaStatus(status);
    } catch (err) {
      setOllamaStatus({ available: false, models: [] });
    }
  };

  useEffect(() => {
    fetchCourses();
    checkStatus();
    // Re-check status every 30 seconds
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    
    try {
      setIsLoading(true);
      const newCourse = await courseAPI.create(newCourseName.trim());
      await fetchCourses();
      setSelectedCourse(newCourse.id);
      setNewCourseName('');
      setIsCreatingCourse(false);
    } catch (err) {
      setError('Failed to create course');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !selectedCourse || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError('');

    try {
      const response = await qaAPI.askSimple(selectedCourse, userMessage.content);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to get response');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const exampleCards = [
    { icon: Brain, label: 'Scientific Explanation', color: 'text-blue-500' },
    { icon: Quote, label: 'Literary Analysis', color: 'text-purple-500' },
    { icon: LayoutIcon, label: 'Structural Overview', color: 'text-orange-500' },
    { icon: BookOpen, label: 'Key References', color: 'text-green-500' },
  ];

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-gray-50 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div 
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors group"
            title={ollamaStatus.available ? (ollamaStatus.model_loaded ? 'Model Ready' : 'Model Loading/Missing') : 'Ollama Offline'}
          >
            <div className={cn(
              "w-2 h-2 rounded-full",
              ollamaStatus.available 
                ? (ollamaStatus.model_loaded ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-yellow-400") 
                : "bg-red-400"
            )} />
            <span className="text-sm font-semibold text-gray-700">
              {ollamaStatus.available 
                ? (ollamaStatus.model_loaded 
                    ? `AI Ready (${ollamaStatus.active_model || 'Loading...'})` 
                    : 'AI Loading...') 
                : 'AI Offline'}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all">
            <Search className="w-5 h-5" />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-all border border-gray-100">
            <UserPlus className="w-4 h-4" />
            <span className="text-sm font-medium">Invite</span>
          </button>
          <button 
            onClick={() => setMessages([])}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">New Thread</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="max-w-3xl mx-auto px-6 pt-16 pb-32">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center">
              {/* Central Orb & Visuals */}
              <div className="relative mb-8 w-40 h-40 flex items-center justify-center">
                <div className="orb-glow scale-150" />
                <div className="bg-white p-6 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative z-10 border border-gray-50">
                  <Sparkles className="w-12 h-12 text-purple-600 animate-pulse-slow" />
                </div>
              </div>

              {/* Greeting */}
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {getGreeting()}, {user?.username?.split(' ')[0] || 'User'}
                </h2>
                <p className="text-xl text-gray-400 font-medium tracking-tight">
                  What's on your mind?
                </p>
              </div>

              {/* Input Area (Centered when empty) */}
              <div className="w-full max-w-2xl mb-12">
                <form onSubmit={handleSubmit} className="relative group">
                  <div className={cn(
                    "flex flex-col bg-white rounded-3xl border-2 transition-all duration-300 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)]",
                    isLoading ? "border-purple-200" : "border-gray-100 group-focus-within:border-purple-300 group-focus-within:shadow-[0_8px_40px_-12px_rgba(168,85,247,0.15)]"
                  )}>
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={selectedCourse ? "Ask anything..." : "Select a course first"}
                      className="w-full px-6 py-4 bg-transparent resize-none focus:outline-none text-lg text-gray-800 placeholder-gray-300"
                      rows={1}
                      style={{ minHeight: '60px' }}
                      disabled={!selectedCourse || isLoading}
                    />
                    
                    <div className="flex items-center justify-between px-4 pb-4">
                      <div className="flex items-center gap-1">
                        <button type="button" className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all" title="Attach file">
                          <Paperclip className="w-5 h-5" />
                        </button>
                        <div className="h-4 w-[1px] bg-gray-100 mx-1" />
                        <button 
                          type="button" 
                          onClick={() => setWritingStyle(s => s === 'Academic' ? 'Creative' : 'Academic')}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-gray-500 hover:bg-gray-50 rounded-lg transition-all"
                        >
                          <Globe className="w-4 h-4" />
                          <span className="text-xs font-semibold">{writingStyle}</span>
                          <ChevronDown className="w-3 h-3" />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setUseCitations(!useCitations)}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all",
                            useCitations ? "bg-gray-50 text-purple-600" : "text-gray-400 hover:bg-gray-50"
                          )}
                        >
                          <BookOpen className="w-4 h-4" />
                          <span className="text-xs font-semibold">Citations</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={!input.trim() || !selectedCourse || isLoading}
                        className={cn(
                          "p-2.5 rounded-full transition-all duration-300",
                          input.trim() && selectedCourse && !isLoading
                            ? "bg-purple-600 text-white shadow-lg hover:scale-105 active:scale-95"
                            : "bg-gray-100 text-gray-300"
                        )}
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <ArrowUp className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Course Indicator */}
                <div className="mt-4 flex flex-col items-center gap-2">
                  <div className="flex items-center justify-center gap-4">
                    <p className="text-xs text-gray-400 font-medium">Currently analyzing:</p>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedCourse || ''}
                        onChange={(e) => setSelectedCourse(Number(e.target.value))}
                        className="text-xs font-bold text-gray-600 bg-gray-50 px-2 py-1 rounded hover:bg-gray-100 outline-none cursor-pointer"
                      >
                        <option value="" disabled>Select course</option>
                        {courses.map((course) => (
                          <option key={course.id} value={course.id}>{course.name}</option>
                        ))}
                      </select>
                      
                      <button 
                        onClick={() => setIsCreatingCourse(true)}
                        className="text-[10px] font-bold text-purple-600 hover:text-purple-700 p-1 uppercase tracking-wider"
                      >
                        + Create
                      </button>
                    </div>
                  </div>

                  {isCreatingCourse && (
                    <form onSubmit={handleCreateCourse} className="flex items-center gap-2 mt-2">
                      <input 
                        type="text"
                        placeholder="Course Name..."
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                        className="text-xs px-2 py-1 border rounded-md outline-none focus:border-purple-300"
                        autoFocus
                      />
                      <button 
                        type="submit"
                        disabled={isLoading || !newCourseName.trim()}
                        className="text-[10px] font-bold text-white bg-purple-600 px-2 py-1 rounded hover:bg-purple-700 transition-colors"
                      >
                        Add
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsCreatingCourse(false)}
                        className="text-[10px] font-bold text-gray-400 hover:text-gray-600"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Discovery Section */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {exampleCards.map((card, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(card.label)}
                    className="premium-card p-4 flex flex-col items-start gap-4 text-left group"
                  >
                    <div className={cn("p-2 rounded-lg bg-gray-50 transition-colors group-hover:bg-white", card.color)}>
                      <card.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{card.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Messages View */
            <div className="space-y-8">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-6 max-w-full group",
                    message.role === 'user' ? 'flex-row-reverse' : ''
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-105",
                    message.role === 'user' ? 'bg-gray-900 border border-gray-800' : 'bg-white border border-gray-100'
                  )}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-purple-600" />
                    )}
                  </div>

                  <div className={cn(
                    "flex flex-col gap-2 max-w-[85%]",
                    message.role === 'user' ? 'items-end' : ''
                  )}>
                    <div className={cn(
                      "px-1 py-1 rounded-2xl",
                      message.role === 'user' ? 'text-gray-800' : 'text-gray-800'
                    )}>
                      <p className="text-[17px] leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>

                    {message.sources && message.sources.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {message.sources.map((source, i) => (
                          <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100 transition-colors cursor-default">
                            <FileText className="w-3.5 h-3.5" />
                            {source}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-6">
                  <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-purple-200 animate-pulse" />
                  </div>
                  <div className="flex flex-col gap-3 pt-2">
                    <div className="w-64 h-2.5 bg-gray-50 rounded-full animate-pulse" />
                    <div className="w-48 h-2.5 bg-gray-50 rounded-full animate-pulse" />
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-3 bg-red-50 text-red-500 px-4 py-3 rounded-2xl border border-red-100 text-sm font-medium">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  {error}
                </div>
              )}
              
              <div ref={messagesEndRef} className="h-8" />
            </div>
          )}
        </div>
      </div>

      {/* Persistent Input (when chatting) */}
      {messages.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="relative">
              <div className="flex flex-col bg-white rounded-2xl border-2 border-gray-100 shadow-[0_-8px_40px_-12px_rgba(0,0,0,0.05)] focus-within:border-purple-200 transition-all">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Follow up..."
                  className="w-full px-5 py-4 bg-transparent resize-none focus:outline-none text-gray-800"
                  rows={1}
                  disabled={isLoading}
                />
                <div className="flex items-center justify-between px-3 pb-3">
                  <div className="flex items-center gap-1">
                    <button type="button" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"><Paperclip className="w-5 h-5" /></button>
                  </div>
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      input.trim() && !isLoading ? "bg-gray-900 text-white shadow-md" : "bg-gray-100 text-gray-300"
                    )}
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
