import { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Trash2,
  Cloud,
  File,
  X,
  ChevronDown,
  BookOpen
} from 'lucide-react';
import { courseAPI, materialAPI, ingestAPI } from '@/lib/api';
import { formatDate, cn } from '@/lib/utils';

interface Course {
  id: number;
  name: string;
  description: string;
}

interface Material {
  id: number;
  course_id: number;
  filename: string;
  filepath: string;
  uploaded_at: string;
}

export default function UploadPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isIngesting, setIsIngesting] = useState<number | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;

    try {
      setIsUploading(true);
      const newCourse = await courseAPI.create(newCourseName.trim());
      await fetchCourses();
      setSelectedCourse(newCourse.id);
      setNewCourseName('');
      setIsCreatingCourse(false);
      setSuccess(`Course "${newCourse.name}" created successfully!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to create course');
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchMaterials(selectedCourse);
    }
  }, [selectedCourse]);

  const fetchMaterials = async (courseId: number) => {
    try {
      const data = await materialAPI.list(courseId);
      setMaterials(data);
    } catch (err) {
      console.error('Failed to load materials:', err);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!selectedCourse) return;

    setIsUploading(true);
    setError('');
    setSuccess('');

    try {
      const newMaterial = await materialAPI.upload(selectedCourse, file);
      setMaterials([...materials, newMaterial]);
      setSuccess(`"${file.name}" uploaded successfully!`);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleFileUpload(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFileUpload(file);
    }
  };

  const handleIngest = async (material_id: number) => {
    setIsIngesting(material_id);
    setError('');
    setSuccess('');

    try {
      await ingestAPI.ingest(material_id);
      setSuccess('Material processed and indexed for AI!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to process material');
    } finally {
      setIsIngesting(null);
    }
  };

  const handleDeleteMaterial = async (id: number, filename: string) => {
    console.log(`[UploadPage] Initiating deletion for material ID: ${id}, filename: ${filename}`);
    
    if (!window.confirm(`Are you sure you want to delete "${filename}"? This will also remove it from the AI's knowledge base.`)) {
      console.log(`[UploadPage] Deletion cancelled by user for: ${filename}`);
      return;
    }

    setError('');
    setSuccess('');

    try {
      console.log(`[UploadPage] Calling materialAPI.remove(${id})...`);
      await materialAPI.remove(id);
      console.log(`[UploadPage] API call for deletion successful.`);
      
      setMaterials(prev => prev.filter(m => m.id !== id));
      setSuccess(`"${filename}" deleted successfully.`);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      console.error(`[UploadPage] Deletion failed:`, err);
      setError(err.response?.data?.detail || 'Failed to delete material');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 bg-transparent overflow-hidden">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-xs font-bold tracking-wider uppercase">
              Professor Tools
            </span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">
            Course <span className="text-purple-600">Materials</span>
          </h1>
          <p className="text-gray-500 text-lg max-w-xl">
            Upload and process documents to power your course-specific AI tutor.
          </p>
        </div>

        <div className="flex flex-col gap-2 min-w-[280px]">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Active Course
            </label>
            <button 
              onClick={() => setIsCreatingCourse(!isCreatingCourse)}
              className="text-[10px] font-bold text-purple-600 hover:text-purple-700 uppercase tracking-wider"
            >
              {isCreatingCourse ? 'Cancel' : '+ New Course'}
            </button>
          </div>
          
          {isCreatingCourse ? (
            <form onSubmit={handleCreateCourse} className="flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <input
                type="text"
                placeholder="Course name..."
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="flex-1 px-4 py-2 text-sm bg-white border border-purple-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-100 transition-all"
                autoFocus
              />
              <button
                type="submit"
                disabled={isUploading || !newCourseName.trim()}
                className="px-4 py-2 text-sm font-bold text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition-all shadow-md active:scale-95 disabled:bg-gray-300 disabled:scale-100"
              >
                Add
              </button>
            </form>
          ) : (
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-purple-500 transition-colors">
                <BookOpen className="w-4 h-4 text-gray-400" />
              </div>
              <select
                value={selectedCourse || ''}
                onChange={(e) => setSelectedCourse(Number(e.target.value))}
                className="w-full pl-10 pr-10 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-200 transition-all cursor-pointer shadow-sm appearance-none"
              >
                <option value="" disabled>Select a course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <ChevronDown className="w-4 h-4 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="fixed top-8 right-8 z-50 flex flex-col gap-3">
        {success && (
          <div className="bg-white border border-gray-100 text-gray-900 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-in">
            <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <span className="font-medium whitespace-nowrap">{success}</span>
            <button onClick={() => setSuccess('')} className="ml-4 p-1 hover:bg-gray-50 rounded-lg">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        )}
        {error && (
          <div className="bg-white border border-gray-100 text-gray-900 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-in">
            <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <span className="font-medium text-red-600 whitespace-nowrap">{error}</span>
            <button onClick={() => setError('')} className="ml-4 p-1 hover:bg-gray-50 rounded-lg">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
        {/* Left Column: Upload */}
        <div className="lg:col-span-5 space-y-8 animate-in fade-in slide-in-from-left-4 duration-700 delay-100">
          <div className="premium-card p-8 bg-white">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center">
                <Upload className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Add New Resource</h3>
            </div>

            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group relative border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 cursor-pointer overflow-hidden",
                isDragOver 
                  ? "border-purple-400 bg-purple-50/50" 
                  : "border-gray-100 hover:border-purple-200 hover:bg-gray-50/50",
                isUploading && "pointer-events-none opacity-50"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md"
                onChange={handleFileChange}
                className="hidden"
                disabled={!selectedCourse || isUploading}
              />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className={cn(
                  "w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300",
                  isDragOver ? "bg-purple-600 shadow-lg scale-110" : "bg-white shadow-sm ring-1 ring-gray-100 group-hover:scale-110"
                )}>
                  <Cloud className={cn("w-10 h-10 transition-colors", isDragOver ? "text-white" : "text-gray-400")} />
                </div>
                
                {isUploading ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-4" />
                    <p className="text-gray-900 font-bold">Uploading file...</p>
                  </div>
                ) : (
                  <>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">
                      {isDragOver ? 'Drop it here!' : 'Drop PDF or Click to Browse'}
                    </h4>
                    <p className="text-gray-400 text-sm max-w-[200px] mx-auto">
                      Support for PDF, TXT, and Markdown files up to 20MB.
                    </p>
                  </>
                )}
              </div>
            </div>

            {!selectedCourse && (
              <div className="mt-6 p-4 bg-orange-50 rounded-2xl border border-orange-100 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-orange-700 font-medium leading-relaxed">
                  Please select or create a course before uploading materials.
                </p>
              </div>
            )}
          </div>

          {/* Quick Info */}
          <div className="premium-card p-6 bg-gradient-to-br from-purple-600 to-indigo-700 text-white border-none shadow-xl shadow-purple-900/10">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              How it works
            </h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</div>
                <p className="text-sm text-purple-50">Upload: Your file is securely stored in the course database.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</div>
                <p className="text-sm text-purple-50">Process: AI extracts text and generates neural embeddings.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</div>
                <p className="text-sm text-purple-50">Learn: Students can ask questions and study with direct citations.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: List */}
        <div className="lg:col-span-7 animate-in fade-in slide-in-from-right-4 duration-700 delay-200">
          <div className="premium-card h-full min-h-[500px] flex flex-col bg-white">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Knowledge Base</h3>
                  <p className="text-sm text-gray-400 font-medium">{materials.length} Resources Active</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {materials.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-20 opacity-40">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <File className="w-10 h-10 text-gray-300" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">No documents yet</h4>
                  <p className="text-gray-500">Your uploaded files will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {materials.map((material) => (
                    <div
                      key={material.id}
                      className="group flex flex-col md:flex-row md:items-center gap-4 p-5 bg-white border border-gray-50 rounded-3xl hover:border-purple-200 hover:shadow-sm transition-all duration-300"
                    >
                      <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        <FileText className="w-6 h-6 text-red-500" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate mb-1">{material.filename}</h4>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            {formatDate(material.uploaded_at)}
                          </span>
                          <div className="w-1 h-1 bg-gray-200 rounded-full" />
                          <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">
                            {material.filename.split('.').pop()?.toUpperCase()} Doc
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleIngest(material.id)}
                          disabled={isIngesting === material.id}
                          className={cn(
                            "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-sm",
                            isIngesting === material.id 
                              ? "bg-gray-50 text-gray-300" 
                              : "bg-gray-900 text-white hover:bg-purple-600 hover:scale-105 active:scale-95"
                          )}
                        >
                          {isIngesting === material.id ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Ingesting
                            </>
                          ) : (
                            <>
                              <SparklesIcon className="w-4 h-4" />
                              Analyze AI
                            </>
                          )}
                        </button>
                        <button 
                          onClick={() => handleDeleteMaterial(material.id, material.filename)}
                          className="p-2.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                          title="Delete Material"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/>
    <path d="M19 17v4"/>
    <path d="M3 5h4"/>
    <path d="M17 19h4"/>
  </svg>
);
