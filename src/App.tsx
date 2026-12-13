import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { 
  Cloud, 
  Shield, 
  Settings, 
  Briefcase, 
  BarChart, 
  Code, 
  Infinity,
  ChevronRight, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle,
  Trophy,
  BookOpen,
  Clock,
  Award,
  Search,
  Download,
  Camera,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { CATEGORIES } from './constants';
import { ViewState, Category, Certification, Question } from './types';

const ICON_MAP: Record<string, any> = {
  Cloud,
  Shield,
  Settings,
  Briefcase,
  BarChart,
  Code,
  Infinity
};

export default function App() {
  const [view, setView] = useState<ViewState>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');

  const currentCategory = useMemo(() => {
    if (view.type === 'category' || view.type === 'certification' || view.type === 'exam') {
      return CATEGORIES.find(c => c.id === view.categoryId);
    }
    return null;
  }, [view]);

  const currentCert = useMemo(() => {
    if ((view.type === 'certification' || view.type === 'exam') && currentCategory) {
      return currentCategory.certifications.find(c => c.id === view.certId);
    }
    return null;
  }, [view, currentCategory]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return CATEGORIES;
    return CATEGORIES.filter(cat => 
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.certifications.some(cert => cert.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery]);

  const handleBack = () => {
    if (view.type === 'category') setView({ type: 'home' });
    else if (view.type === 'certification') setView({ type: 'category', categoryId: (view as any).categoryId });
    else if (view.type === 'exam') setView({ type: 'certification', categoryId: (view as any).categoryId, certId: (view as any).certId });
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900 font-sans selection:bg-brand-100">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => setView({ type: 'home' })}
            >
              <img 
                src="https://static.vecteezy.com/system/resources/thumbnails/045/720/728/small_2x/dark-cat-head-free-png.png" 
                alt="Certification Logo" 
                className="w-10 h-10 object-contain group-hover:rotate-6 transition-transform drop-shadow-md"
                referrerPolicy="no-referrer"
              />
              <span className="text-2xl font-bold tracking-tight font-display">Certification</span>
            </div>

            <div className="hidden md:flex items-center flex-1 max-w-md mx-12">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search certifications..." 
                  className="w-full bg-slate-100/50 border-none rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                Professional Excellence
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view.type === 'home' && (
            <HomeView 
              categories={filteredCategories} 
              onSelectCategory={(id) => setView({ type: 'category', categoryId: id })} 
            />
          )}

          {view.type === 'category' && currentCategory && (
            <CategoryView 
              category={currentCategory} 
              onBack={handleBack}
              onSelectCert={(id) => setView({ type: 'certification', categoryId: currentCategory.id, certId: id })}
            />
          )}

          {view.type === 'certification' && currentCategory && currentCert && (
            <CertificationView 
              category={currentCategory}
              certification={currentCert}
              onBack={handleBack}
              onStartExam={() => setView({ type: 'exam', categoryId: currentCategory.id, certId: currentCert.id })}
            />
          )}

          {view.type === 'exam' && currentCategory && currentCert && (
            <ExamView 
              certification={currentCert}
              onBack={handleBack}
            />
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-gray-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li><a href="#" className="hover:text-blue-600">Browse All</a></li>
                <li><a href="#" className="hover:text-blue-600">Newest</a></li>
                <li><a href="#" className="hover:text-blue-600">Popular</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">Support</h3>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li><a href="#" className="hover:text-blue-600">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-600">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-600">FAQ</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-100 text-center text-gray-400 text-xs">
            © 2026 Certification Center by havins technologies. All rights reserved by vins cloud
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomeView({ categories, onSelectCategory }: { categories: Category[], onSelectCategory: (id: string) => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-16 py-8"
    >
      <section className="text-center space-y-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-block px-4 py-1.5 bg-brand-50 text-brand-700 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
        >
          Elevate Your Career
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 leading-[1.1]">
          Master Your Next <span className="text-brand-600 relative">
            Certification
            <svg className="absolute -bottom-2 left-0 w-full h-2 text-brand-200" viewBox="0 0 100 10" preserveAspectRatio="none">
              <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" />
            </svg>
          </span>
        </h1>
        <p className="text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto">
          The most comprehensive platform for IT, Cloud, and Security certification preparation. 
          Practice with real-world scenarios and pass your exams with confidence exclusively in vins cloud.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Cloud;
          return (
            <motion.div
              key={cat.id}
              whileHover={{ y: -8 }}
              onClick={() => onSelectCategory(cat.id)}
              className="group bg-white p-10 rounded-[2.5rem] border border-slate-200 card-hover cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-brand-50 rounded-full -mr-20 -mt-20 transition-transform group-hover:scale-125 duration-500" />
              <div className="relative">
                <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-brand-600 group-hover:text-white transition-all duration-300 group-hover:rotate-12">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-slate-900">{cat.name}</h3>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                  Comprehensive training for {cat.certifications.length} professional certifications.
                </p>
                <div className="flex items-center text-brand-600 font-bold text-sm group-hover:gap-3 transition-all">
                  Explore Training <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function CategoryView({ category, onBack, onSelectCert }: { category: Category, onBack: () => void, onSelectCert: (id: string) => void }) {
  const Icon = ICON_MAP[category.icon] || Cloud;
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-10"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-brand-600 transition-colors font-bold text-xs uppercase tracking-widest"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Categories
      </button>

      <div className="flex items-center gap-6">
        <div className="w-20 h-20 bg-brand-600 text-white rounded-3xl flex items-center justify-center shadow-xl shadow-brand-600/20">
          <Icon className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-slate-900">{category.name} Training</h1>
          <p className="text-slate-500 text-lg">Select a certification to begin your professional journey</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {category.certifications.map((cert) => (
          <div 
            key={cert.id}
            onClick={() => onSelectCert(cert.id)}
            className="bg-white p-8 rounded-[2rem] border border-slate-200 card-hover cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-6">
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.15em] ${
                cert.level === 'Beginner' ? 'bg-emerald-50 text-emerald-700' :
                cert.level === 'Intermediate' ? 'bg-amber-50 text-amber-700' :
                'bg-rose-50 text-rose-700'
              }`}>
                {cert.level}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cert.provider}</span>
            </div>
            <h3 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-brand-600 transition-colors">{cert.name}</h3>
            <p className="text-slate-500 text-sm mb-8 line-clamp-2 leading-relaxed">{cert.description}</p>
            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
              <div className="flex items-center gap-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> 50 Questions</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 90 min</span>
              </div>
              <button className="text-brand-600 font-black text-xs uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                Details <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function LatestUpdates({ certificationName }: { certificationName: string }) {
  const [updates, setUpdates] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpdates() {
      try {
        const response = await fetch('/api/updates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ certificationName })
        });
        if (!response.ok) {
          throw new Error('Failed to fetch updates from server');
        }
        const data = await response.json();
        setUpdates(data.text || 'No recent updates reported.');
      } catch (error) {
        console.error("Error fetching updates:", error);
        setUpdates("Unable to fetch latest updates at this time.");
      } finally {
        setLoading(false);
      }
    }
    fetchUpdates();
  }, [certificationName]);

  return (
    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 mt-8">
      <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-brand-600" /> Latest Exam Updates
      </h3>
      {loading ? (
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Searching for recent changes...
        </div>
      ) : (
        <p className="text-slate-600 text-sm leading-relaxed">{updates}</p>
      )}
    </div>
  );
}

function CertificationView({ category, certification, onBack, onStartExam }: { category: Category, certification: Certification, onBack: () => void, onStartExam: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-5xl mx-auto space-y-10"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-brand-600 transition-colors font-bold text-xs uppercase tracking-widest"
      >
        <ArrowLeft className="w-4 h-4" /> Back to {category.name}
      </button>

      <div className="bg-white rounded-[3rem] border border-slate-200 overflow-hidden shadow-2xl shadow-slate-200/50">
        <div className="bg-brand-900 p-16 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/20 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-400/10 rounded-full -ml-32 -mb-32 blur-2xl" />
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3 text-brand-200 text-xs font-black uppercase tracking-[0.2em]">
              <Award className="w-5 h-5" /> Professional Certification
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight">{certification.name}</h1>
            <p className="text-brand-100 text-xl max-w-3xl leading-relaxed opacity-90">{certification.description}</p>
          </div>
        </div>

        <div className="p-16 grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2 space-y-12">
            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-900">
                <BookOpen className="w-6 h-6 text-brand-600" /> Curriculum Overview
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {['Core Infrastructure', 'Security Best Practices', 'Advanced Troubleshooting', 'Enterprise Deployment'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600 font-medium">
                    <div className="w-6 h-6 bg-emerald-50 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Exam Specifications</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mb-2">Total Questions</span>
                  <span className="text-2xl font-bold text-slate-900">50 Questions</span>
                </div>
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mb-2">Passing Threshold</span>
                  <span className="text-2xl font-bold text-slate-900">70% (35/50)</span>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <div className="p-8 bg-brand-50 rounded-[2.5rem] border border-brand-100 space-y-6 sticky top-24">
              <div className="text-center space-y-1">
                <span className="text-4xl font-black text-brand-900">Free</span>
                <p className="text-brand-600 font-bold text-xs uppercase tracking-widest">Full Practice Access</p>
              </div>
              <button 
                onClick={onStartExam}
                className="w-full bg-brand-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-700 transition-all shadow-xl shadow-brand-600/30 flex items-center justify-center gap-3 group"
              >
                Start Exam <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center justify-center gap-4 pt-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-brand-50 bg-brand-200" />
                  ))}
                </div>
                <span className="text-[10px] font-bold text-brand-700 uppercase tracking-tighter">12k+ Students</span>
              </div>
              
              <LatestUpdates certificationName={certification.name} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ExamView({ certification, onBack }: { certification: Certification, onBack: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState('Initializing...');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchQuestions() {
      try {
        setLoadingStep('Initializing generation engine...');
        
        const totalQuestions = 50;
        const batchSize = 10;
        const allQuestions: Question[] = [];
        const seenQuestionTexts = new Set<string>();

        const fetchQuestionsBatch = async (start: number, count: number, excludeList: string[], retries = 2): Promise<Question[]> => {
          try {
            const response = await fetch('/api/questions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                certificationName: certification.name,
                count,
                start,
                exclude: excludeList
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.error || 'Failed to fetch questions from server');
            }

            const data = await response.json();
            if (!Array.isArray(data) || data.length === 0) {
              throw new Error("Server returned empty questions batch");
            }
            return data;
          } catch (error) {
            if (retries > 0) {
              console.warn(`Retrying batch ${start}, attempts left: ${retries}`, error);
              await new Promise(resolve => setTimeout(resolve, 1500));
              return fetchQuestionsBatch(start, count, excludeList, retries - 1);
            }
            console.error("Batch generation failed:", error);
            throw error;
          }
        };

        let currentStart = 1;
        let attemptsCount = 0;
        const maxAttempts = 10;

        while (allQuestions.length < totalQuestions && isMounted && attemptsCount < maxAttempts) {
          attemptsCount++;
          const needed = totalQuestions - allQuestions.length;
          const count = Math.min(batchSize, needed);
          
          setLoadingStep(`Generating questions ${allQuestions.length + 1}-${Math.min(allQuestions.length + count, totalQuestions)}...`);
          
          const batch = await fetchQuestionsBatch(currentStart, count, allQuestions.map(q => q.text));
          
          if (!batch || batch.length === 0) {
            console.warn("Batch returned zero questions. Aborting further attempts to avoid hanging.");
            break;
          }

          let newQuestionsAdded = 0;
          for (const q of batch) {
            const normalizedText = q.text.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
            if (!seenQuestionTexts.has(normalizedText)) {
              seenQuestionTexts.add(normalizedText);
              
              // Shuffle options and update the correct answer index
              const originalOptions = Array.isArray(q.options) ? [...q.options] : [];
              if (originalOptions.length > 0) {
                const originalCorrectIndex = typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < originalOptions.length 
                  ? q.correctAnswer 
                  : 0;
                
                // Track correct option text or map items
                const mappedOptions = originalOptions.map((opt, index) => ({
                  opt,
                  isCorrect: index === originalCorrectIndex
                }));

                // Perform Fisher-Yates shuffle
                for (let i = mappedOptions.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  const temp = mappedOptions[i];
                  mappedOptions[i] = mappedOptions[j];
                  mappedOptions[j] = temp;
                }

                const shuffledOptions = mappedOptions.map(item => item.opt);
                const newCorrectAnswerIndex = mappedOptions.findIndex(item => item.isCorrect);

                const uniqueId = `q-${allQuestions.length + 1}-${q.id || Math.random().toString(36).substr(2, 9)}`;
                allQuestions.push({
                  ...q,
                  id: uniqueId,
                  options: shuffledOptions,
                  correctAnswer: newCorrectAnswerIndex >= 0 ? newCorrectAnswerIndex : 0
                });
              } else {
                const uniqueId = `q-${allQuestions.length + 1}-${q.id || Math.random().toString(36).substr(2, 9)}`;
                allQuestions.push({
                  ...q,
                  id: uniqueId
                });
              }
              newQuestionsAdded++;
            } else {
              console.warn("Duplicate question detected and skipped:", q.text);
            }
          }

          if (allQuestions.length >= totalQuestions) {
            break;
          }

          currentStart += count;

          if (newQuestionsAdded === 0) {
            console.warn("No new unique questions could be added in this batch. Incrementing offset to try again.");
            currentStart += 10;
          }
        }
        
        if (isMounted) {
          if (allQuestions.length < totalQuestions) {
            console.warn(`Only generated ${allQuestions.length} questions, but proceeding.`);
          }
          setQuestions(allQuestions);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error generating questions:", error);
        if (isMounted) {
          setLoadingStep('Question generation failed. Both Groq and Gemini engines are unavailable. Please try again later.');
        }
      }
    }

    fetchQuestions();
    return () => { isMounted = false; };
  }, [certification]);

  const currentQuestion = questions[currentQuestionIndex];

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    if (isCorrect) setScore(s => s + 1);
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
    } else {
      setShowResults(true);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-8">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-brand-100 border-t-brand-600 rounded-full animate-spin" />
          <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-brand-600 animate-pulse" />
        </div>
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-slate-900">Preparing Your Exam</h2>
          <p className="text-slate-500 font-medium animate-pulse">{loadingStep}</p>
          <p className="text-xs text-slate-400">This may take a moment as we curate 50 professional questions...</p>
        </div>
        
        {loadingStep.includes('Failed') && (
          <button 
            onClick={() => window.location.reload()}
            className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/20"
          >
            Retry Generation
          </button>
        )}

        <button 
          onClick={onBack}
          className="mt-4 text-slate-400 hover:text-brand-600 transition-colors font-bold text-sm flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </button>
      </div>
    );
  }

  if (showCertificate) {
    return <CertificateView certification={certification} score={score} total={questions.length} onBack={onBack} />;
  }

  if (showResults) {
    const percentage = (score / questions.length) * 100;
    const passed = percentage >= 70;

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-3xl mx-auto text-center space-y-10 py-16"
      >
        <div className={`w-28 h-28 mx-auto rounded-[2rem] flex items-center justify-center shadow-2xl ${passed ? 'bg-emerald-50 text-emerald-600 shadow-emerald-500/20' : 'bg-rose-50 text-rose-600 shadow-rose-500/20'}`}>
          {passed ? <Trophy className="w-14 h-14" /> : <XCircle className="w-14 h-14" />}
        </div>
        
        <div className="space-y-3">
          <h1 className="text-5xl font-bold text-slate-900">{passed ? 'Congratulations!' : 'Keep Practicing'}</h1>
          <p className="text-slate-500 text-lg">You've completed the {certification.name} practice exam.</p>
        </div>

        <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-200/50 inline-block min-w-[400px]">
          <div className="text-7xl font-black text-brand-600 mb-3 tracking-tighter">{percentage.toFixed(1)}%</div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Final Performance Score</div>
          <div className="mt-10 pt-10 border-t border-slate-100 grid grid-cols-2 gap-8">
            <div>
              <div className="text-3xl font-bold text-slate-900">{score}</div>
              <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Correct</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">{questions.length - score}</div>
              <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Incorrect</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-5 justify-center pt-4">
          {passed && (
            <button 
              onClick={() => setShowCertificate(true)}
              className="bg-emerald-600 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/30"
            >
              <Award className="w-5 h-5" /> View Certificate
            </button>
          )}
          <button 
            onClick={() => window.location.reload()}
            className="bg-brand-600 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-brand-600/30"
          >
            <RefreshCw className="w-5 h-5" /> Retake Exam
          </button>
          <button 
            onClick={onBack}
            className="bg-slate-100 text-slate-600 px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
          >
            Dashboard
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-10"
    >
      <div className="flex justify-between items-center">
        <button 
          onClick={onBack}
          className="text-slate-400 hover:text-rose-500 transition-colors font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Terminate Session
        </button>
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-100 px-4 py-2 rounded-full">
          Progress: {currentQuestionIndex + 1} / {questions.length}
        </div>
      </div>

      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden shadow-inner">
        <motion.div 
          className="h-full bg-brand-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]"
          initial={{ width: 0 }}
          animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="bg-white p-10 md:p-16 rounded-[3rem] border border-slate-200 shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16" />
        
        <h2 className="text-3xl font-bold leading-tight text-slate-900 relative z-10">{currentQuestion.text}</h2>

        <div className="space-y-4 relative z-10">
          {currentQuestion.options.map((option, index) => {
            const isCorrect = index === currentQuestion.correctAnswer;
            const isSelected = selectedAnswer === index;
            
            let variant = "default";
            if (isSubmitted) {
              if (isCorrect) variant = "correct";
              else if (isSelected) variant = "incorrect";
            } else if (isSelected) {
              variant = "selected";
            }

            return (
              <button
                key={index}
                disabled={isSubmitted}
                onClick={() => setSelectedAnswer(index)}
                className={`w-full text-left p-6 rounded-2xl border-2 transition-all flex items-center justify-between group relative overflow-hidden ${
                  variant === 'correct' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' :
                  variant === 'incorrect' ? 'bg-rose-50 border-rose-500 text-rose-700' :
                  variant === 'selected' ? 'bg-brand-50 border-brand-500 text-brand-700' :
                  'bg-white border-slate-100 hover:border-slate-300 text-slate-700'
                }`}
              >
                <span className="font-bold text-lg">{option}</span>
                {isSubmitted && isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                {isSubmitted && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-rose-500" />}
              </button>
            );
          })}
        </div>

        {isSubmitted && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-8 rounded-3xl border ${selectedAnswer === currentQuestion.correctAnswer ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}
          >
            <div className="font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
              {selectedAnswer === currentQuestion.correctAnswer ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {selectedAnswer === currentQuestion.correctAnswer ? 'Verification Successful' : 'Verification Failed'}
            </div>
            <p className="text-sm leading-relaxed font-medium opacity-90">{currentQuestion.explanation}</p>
          </motion.div>
        )}

        <div className="pt-6 flex justify-end relative z-10">
          {!isSubmitted ? (
            <button
              disabled={selectedAnswer === null}
              onClick={handleSubmit}
              className="bg-brand-600 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-brand-600/30"
            >
              Verify Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="bg-brand-600 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-700 transition-all shadow-xl shadow-brand-600/30 flex items-center gap-3 group"
            >
              {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finalize Exam'} <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function CertificateView({ certification, score, total, onBack }: { certification: Certification, score: number, total: number, onBack: () => void }) {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    const element = document.getElementById('certificate');
    if (!element) return;

    try {
      setIsDownloading(true);

      const canvas = await html2canvas(element, {
        scale: 3, // High density image representation
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FFFEFA',
        scrollX: 0,
        scrollY: -window.scrollY, // Avoid container offset shift
        windowWidth: element.clientWidth,
        windowHeight: element.clientHeight
      });

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const canvasRatio = canvas.height / canvas.width;
      let finalWidth = pageWidth - 20; // 10mm margins on sides
      let finalHeight = finalWidth * canvasRatio;

      if (finalHeight > pageHeight - 20) {
        finalHeight = pageHeight - 20;
        finalWidth = finalHeight / canvasRatio;
      }

      const posX = (pageWidth - finalWidth) / 2;
      const posY = (pageHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'PNG', posX, posY, finalWidth, finalHeight);
      pdf.save(`Certification_${certification.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-12 py-16"
    >
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-slate-900">Professional Certification of Achievement</h1>
        <p className="text-slate-500 flex items-center justify-center gap-2 font-medium">
          <Camera className="w-5 h-5 text-brand-600" /> Click <strong>Export to PDF</strong> below to download your high-quality official certificate.
        </p>
      </div>

      <div id="certificate" className="relative bg-white p-2 md:p-6 rounded-[2rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] overflow-hidden">
        {/* Decorative Border */}
        <div className="border-[24px] border-double border-brand-900 p-12 md:p-24 relative bg-[#FFFEFA]">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#1e3a8a 1.5px, transparent 1.5px)', backgroundSize: '32px 32px' }} />
          
          <div className="relative z-10 flex flex-col items-center text-center space-y-12">
            <div className="w-32 h-32 bg-brand-900 rounded-full flex items-center justify-center text-white mb-6 shadow-2xl ring-8 ring-brand-50 overflow-hidden">
              <img 
                src="https://static.vecteezy.com/system/resources/thumbnails/045/720/728/small_2x/dark-cat-head-free-png.png" 
                alt="Certification Logo" 
                className="w-20 h-20 object-contain brightness-0 invert"
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="space-y-3">
              <h2 className="text-lg font-black uppercase tracking-[0.4em] text-brand-900">Certificate of Excellence</h2>
              <div className="h-1 w-48 bg-brand-900 mx-auto rounded-full" />
            </div>

            <div className="space-y-6">
              <p className="text-slate-500 italic font-serif text-2xl">This prestigious award is presented to the candidate for</p>
              <h3 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl">{certification.name}</h3>
              <p className="text-brand-700 font-black uppercase tracking-[0.2em] text-sm">Verified Professional Practice Examination</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 w-full gap-12 pt-16 border-t border-slate-100">
              <div className="space-y-2">
                <div className="text-3xl font-bold text-slate-900">{score} / {total}</div>
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Examination Score</div>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-slate-900">{date}</div>
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Date of Issuance</div>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-emerald-600 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-6 h-6" /> VERIFIED
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Certification Status</div>
              </div>
            </div>

            <div className="pt-20 flex flex-col md:flex-row justify-between w-full max-w-3xl gap-12">
              <div className="text-left space-y-2">
                <div className="font-serif italic text-3xl text-slate-800">Certification Center</div>
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Authorized Issuing Body</div>
              </div>
              <div className="text-right space-y-3">
                <div className="min-w-48 px-4 h-16 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-serif italic text-xl border border-slate-100">
                  Havins Technologies
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Director of Global Education</div>
              </div>
            </div>
          </div>

          {/* Corner Decorations */}
          <div className="absolute top-6 left-6 w-20 h-20 border-t-8 border-l-8 border-brand-900/20" />
          <div className="absolute top-6 right-6 w-20 h-20 border-t-8 border-r-8 border-brand-900/20" />
          <div className="absolute bottom-6 left-6 w-20 h-20 border-b-8 border-l-8 border-brand-900/20" />
          <div className="absolute bottom-6 right-6 w-20 h-20 border-b-8 border-r-8 border-brand-900/20" />
        </div>
      </div>

      <div className="flex justify-center gap-6 pt-8">
        <button 
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="bg-brand-600 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-700 disabled:opacity-50 transition-all flex items-center gap-3 shadow-2xl shadow-brand-600/30 cursor-pointer text-sm"
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" /> Generating PDF...
            </>
          ) : (
            <>
              <Download className="w-6 h-6" /> Export to PDF
            </>
          )}
        </button>
        <button 
          onClick={onBack}
          className="bg-slate-100 text-slate-600 px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all cursor-pointer text-sm"
        >
          Return to Dashboard
        </button>
      </div>
    </motion.div>
  );
}
