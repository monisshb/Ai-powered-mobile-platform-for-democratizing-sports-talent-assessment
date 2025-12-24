
import React, { useState, useCallback, useRef } from 'react';
import { ViewState, AssessmentResult, HistoryItem } from './types';
import { analyzeAthleteImage } from './services/geminiService';
import AssessmentChart from './components/AssessmentChart';
import { 
  Trophy, 
  Upload, 
  History, 
  PlusCircle, 
  ChevronRight, 
  Zap, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Camera
} from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [loading, setLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<AssessmentResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', sport: 'Basketball' });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAssess = async () => {
    if (!selectedImage || !formData.name) return;

    setLoading(true);
    try {
      const base64 = selectedImage.split(',')[1];
      const result = await analyzeAthleteImage(base64, formData.name, formData.sport);
      setCurrentResult(result);
      
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        result,
        imageUrl: selectedImage
      };
      setHistory(prev => [newItem, ...prev]);
    } catch (error) {
      console.error("Assessment failed", error);
      alert("Something went wrong with the AI analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderHome = () => (
    <div className="flex flex-col gap-8 items-center text-center px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mt-12 space-y-4">
        <h1 className="text-5xl md:text-7xl font-sports tracking-tighter text-orange-500 uppercase">
          Unleash Your <br /> Potential
        </h1>
        <p className="text-slate-400 max-w-lg text-lg">
          Get professional scouting insights in seconds. Our AI analyzes your form to give you elite-level feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl mt-8">
        {[
          { icon: <Zap className="text-yellow-400" />, title: "Instant Analysis", desc: "AI-powered feedback on your technique." },
          { icon: <Trophy className="text-orange-400" />, title: "Pro Benchmarks", desc: "See how you compare to the elite." },
          { icon: <CheckCircle className="text-green-400" />, title: "Actionable Steps", desc: "Clear paths to level up your game." }
        ].map((item, i) => (
          <div key={i} className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 hover:border-orange-500/50 transition-colors">
            <div className="mb-4 inline-block">{item.icon}</div>
            <h3 className="text-xl font-bold mb-2">{item.title}</h3>
            <p className="text-slate-400 text-sm">{item.desc}</p>
          </div>
        ))}
      </div>

      <button 
        onClick={() => setView(ViewState.ASSESS)}
        className="mt-8 bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-10 rounded-full flex items-center gap-2 text-xl shadow-lg shadow-orange-900/20 transform transition active:scale-95"
      >
        Start Assessment <ChevronRight />
      </button>
    </div>
  );

  const renderAssess = () => (
    <div className="max-w-2xl mx-auto p-4 space-y-8 pb-24 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <button onClick={() => setView(ViewState.HOME)} className="text-slate-400 hover:text-white">Back</button>
        <h2 className="text-3xl font-sports text-orange-500">New Talent Assessment</h2>
      </div>

      {!currentResult ? (
        <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700 space-y-6">
          <div className="space-y-4">
            <label className="block">
              <span className="text-slate-400 text-sm">Athlete Name</span>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter athlete name"
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
              />
            </label>

            <label className="block">
              <span className="text-slate-400 text-sm">Sport</span>
              <select 
                value={formData.sport}
                onChange={(e) => setFormData({...formData, sport: e.target.value})}
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
              >
                <option>Basketball</option>
                <option>Soccer</option>
                <option>Tennis</option>
                <option>Golf</option>
                <option>Cricket</option>
                <option>Athletics</option>
              </select>
            </label>
          </div>

          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 rounded-2xl h-64 flex flex-col items-center justify-center gap-4 hover:border-orange-500 transition-colors cursor-pointer relative overflow-hidden group"
          >
            {selectedImage ? (
              <>
                <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white font-bold">Change Image</p>
                </div>
              </>
            ) : (
              <>
                <Upload className="w-12 h-12 text-slate-500" />
                <p className="text-slate-400">Upload action photo or video frame</p>
              </>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          <button 
            disabled={loading || !selectedImage || !formData.name}
            onClick={handleAssess}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-700 disabled:text-slate-400 py-4 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="animate-spin" /> Analyzing Performance...</>
            ) : (
              "Generate Scouting Report"
            )}
          </button>
        </div>
      ) : (
        <div className="bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 animate-in zoom-in-95 duration-500">
          <div className="h-48 relative">
            <img src={selectedImage || ''} alt="Action" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
            <div className="absolute bottom-4 left-6">
              <h3 className="text-3xl font-sports tracking-wide">{currentResult.athleteName}</h3>
              <p className="text-orange-400 font-bold">{currentResult.sport}</p>
            </div>
          </div>

          <div className="p-6 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <h4 className="text-slate-400 uppercase text-xs font-bold tracking-widest mb-4">Skill Breakdown</h4>
                <AssessmentChart scores={currentResult.scores} />
              </div>
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700">
                <h4 className="text-slate-400 uppercase text-xs font-bold tracking-widest mb-2">Pro Comparison</h4>
                <p className="text-2xl font-bold text-orange-500">{currentResult.proComparison}</p>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <h4 className="text-slate-400 uppercase text-xs font-bold tracking-widest mb-2">Overall Summary</h4>
                  <p className="text-sm leading-relaxed">{currentResult.summary}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/20">
                <h5 className="text-green-400 font-bold flex items-center gap-2 mb-2">
                  <CheckCircle size={16} /> Key Strengths
                </h5>
                <ul className="text-sm space-y-1">
                  {currentResult.strengths.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
              </div>
              <div className="bg-orange-500/10 p-4 rounded-xl border border-orange-500/20">
                <h5 className="text-orange-400 font-bold flex items-center gap-2 mb-2">
                  <AlertCircle size={16} /> Growth Areas
                </h5>
                <ul className="text-sm space-y-1">
                  {currentResult.areasForImprovement.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
              </div>
            </div>

            <button 
              onClick={() => {
                setCurrentResult(null);
                setSelectedImage(null);
              }}
              className="w-full bg-slate-700 hover:bg-slate-600 py-3 rounded-xl font-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderDashboard = () => (
    <div className="max-w-4xl mx-auto p-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-sports text-orange-500">Talent Dashboard</h2>
        <span className="bg-slate-800 px-3 py-1 rounded-full text-xs text-slate-400">{history.length} Assessments</span>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/50 rounded-3xl border border-dashed border-slate-700">
          <History className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No assessments yet.</p>
          <button 
            onClick={() => setView(ViewState.ASSESS)}
            className="mt-4 text-orange-500 font-bold hover:underline"
          >
            Start your first one
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {history.map((item) => (
            <div key={item.id} className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 flex">
              <div className="w-32 h-auto flex-shrink-0">
                <img src={item.imageUrl} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-lg">{item.result.athleteName}</h4>
                    <span className="text-[10px] bg-orange-600/20 text-orange-500 px-2 py-0.5 rounded uppercase font-bold">{item.result.sport}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">{item.date}</p>
                  <p className="text-xs line-clamp-2 text-slate-300 italic">"Matches {item.result.proComparison}..."</p>
                </div>
                <div className="flex gap-1 mt-2">
                  <div className="h-1 bg-slate-700 flex-grow rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500" style={{ width: `${item.result.scores.potential}%` }}></div>
                  </div>
                  <span className="text-[10px] text-slate-400">{item.result.scores.potential}% Pot.</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 pb-20 overflow-x-hidden">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(ViewState.HOME)}>
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center font-sports text-xl italic">A</div>
          <span className="text-xl font-sports tracking-wider">ATHLETIX<span className="text-orange-600">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-slate-400 hover:text-white transition-colors">
            <Camera size={20} />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto">
        {view === ViewState.HOME && renderHome()}
        {view === ViewState.ASSESS && renderAssess()}
        {view === ViewState.DASHBOARD && renderDashboard()}
      </main>

      {/* Sticky Bottom Nav */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-full px-8 py-4 flex justify-between items-center shadow-2xl z-50">
        <button 
          onClick={() => setView(ViewState.HOME)}
          className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.HOME ? 'text-orange-500 scale-110' : 'text-slate-500'}`}
        >
          <Zap size={20} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Explore</span>
        </button>
        <button 
          onClick={() => setView(ViewState.ASSESS)}
          className={`relative flex flex-col items-center gap-1 transition-all ${view === ViewState.ASSESS ? 'text-orange-500 scale-110' : 'text-slate-500'}`}
        >
          <div className="absolute -top-10 bg-orange-600 text-white p-3 rounded-full shadow-lg border-4 border-slate-900">
            <PlusCircle size={28} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-tighter mt-6">Assess</span>
        </button>
        <button 
          onClick={() => setView(ViewState.DASHBOARD)}
          className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.DASHBOARD ? 'text-orange-500 scale-110' : 'text-slate-500'}`}
        >
          <History size={20} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">History</span>
        </button>
      </div>
    </div>
  );
};

export default App;
