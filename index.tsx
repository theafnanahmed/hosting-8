
import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell 
} from 'recharts';

// --- Types ---
interface Project {
  id: string;
  name: string;
  repo: string;
  status: 'online' | 'building' | 'failed' | 'idle';
  url: string;
  lastDeployed: string;
  framework: 'react' | 'nextjs' | 'vue' | 'static';
  traffic: number;
}

interface AIAdvice {
  title: string;
  content: string;
  impact: 'high' | 'medium' | 'low';
}

// --- Services ---
// Fix: Use process.env.API_KEY directly as a named parameter without default empty string
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getDeploymentAdvice = async (projectName: string, framework: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest 3 high-impact deployment optimizations for a ${framework} project named ${projectName}. Focus on performance, security, and CI/CD best practices.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              impact: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
            },
            required: ["title", "content", "impact"]
          }
        }
      }
    });
    // Fix: Access .text property directly
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Advice Error:", error);
    return [
      { title: "CDN Optimization", content: "Enable global edge caching to reduce TTFB.", impact: "high" },
      { title: "Bundle Splitting", content: "Use code splitting to reduce initial JS payload.", impact: "medium" },
      { title: "Security Headers", content: "Implement CSP and HSTS headers for production.", impact: "high" }
    ];
  }
};

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const menuItems = [
    { id: 'projects', label: 'Projects', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
    { id: 'deployments', label: 'Deployments', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: 'ai-tools', label: 'AI Optimizer', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-40">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-white">NovaDeploy</span>
        </div>
      </div>
      <nav className="flex-1 px-4 mt-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === item.id
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
            </svg>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

// Fix: Use React.FC to allow for standard props like 'key' in mapped lists
const ProjectCard: React.FC<{ project: Project, onClick: (p: Project) => void }> = ({ project, onClick }) => {
  const statusColors = {
    online: 'bg-emerald-500',
    building: 'bg-amber-500 animate-pulse',
    failed: 'bg-rose-500',
    idle: 'bg-slate-500',
  };

  return (
    <div 
      onClick={() => onClick(project)}
      className="bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:border-indigo-500/50 transition-all cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center border border-slate-700">
            <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${project.name}`} alt={project.name} className="w-8 h-8 opacity-80" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">{project.name}</h3>
            <p className="text-sm text-slate-500 truncate max-w-[150px]">{project.repo}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-700">
          <div className={`w-2 h-2 rounded-full ${statusColors[project.status]}`}></div>
          <span className="text-xs font-medium text-slate-300 capitalize">{project.status}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Traffic (24h)</p>
          <p className="text-sm font-semibold text-white">{(project.traffic / 1000).toFixed(1)}k visits</p>
        </div>
        <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Framework</p>
          <p className="text-sm font-semibold text-white capitalize">{project.framework}</p>
        </div>
      </div>
    </div>
  );
};

const BuildLogs = ({ mode }: { mode: 'git' | 'manual' }) => {
  const [logs, setLogs] = useState<{time: string, msg: string, type: string}[]>([]);
  
  useEffect(() => {
    const gitLogs = [
      { time: '14:20:01', msg: 'Cloning repository from GitHub...', type: 'info' },
      { time: '14:20:05', msg: 'Checking environment variables...', type: 'info' },
      { time: '14:20:08', msg: 'Running "npm install" (v18.x)...', type: 'info' },
      { time: '14:20:15', msg: 'Creating production optimized build...', type: 'info' },
      { time: '14:20:25', msg: 'Compiled successfully. Size: 1.2MB', type: 'success' },
      { time: '14:20:30', msg: 'Deploying to global edge network...', type: 'info' },
    ];
    const sequence = mode === 'git' ? gitLogs : [
      { time: '14:20:01', msg: 'Receiving build artifacts...', type: 'info' },
      { time: '14:20:03', msg: 'Analyzing directory structure...', type: 'info' },
      { time: '14:20:05', msg: 'Checksum verification passed.', type: 'success' },
      { time: '14:20:10', msg: 'Deployment live!', type: 'success' },
    ];
    setLogs([]);
    sequence.forEach((log, i) => {
      setTimeout(() => setLogs(prev => [...prev, log]), i * 1500);
    });
  }, [mode]);

  return (
    <div className="space-y-1">
      {logs.map((log, i) => (
        <div key={i} className="flex gap-4 animate-in slide-in-from-left duration-500">
          <span className="text-slate-600 shrink-0">[{log.time}]</span>
          <span className={log.type === 'info' ? 'text-slate-400' : log.type === 'success' ? 'text-indigo-400 font-bold' : 'text-rose-400'}>
            {log.msg}
          </span>
        </div>
      ))}
      {logs.length < 4 && (
        <div className="flex gap-2 items-center mt-2">
          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
        </div>
      )}
    </div>
  );
};

const AnalyticsView = () => {
  const data = [
    { name: '00:00', req: 4000, latency: 240 },
    { name: '08:00', req: 2000, latency: 210 },
    { name: '16:00', req: 1890, latency: 220 },
    { name: '23:59', req: 3490, latency: 280 },
  ];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Traffic Over Time</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="req" stroke="#6366f1" fill="#6366f133" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Latency Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Bar dataKey="latency" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState<Project[]>([
    { id: '1', name: 'store-front-v2', repo: 'github.com/user/store-front', status: 'online', url: 'store-v2.nova.app', lastDeployed: '2h ago', framework: 'nextjs', traffic: 12400 },
    { id: '2', name: 'admin-dashboard', repo: 'github.com/user/admin-panel', status: 'online', url: 'admin.nova.app', lastDeployed: '12m ago', framework: 'react', traffic: 3200 },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [deployMode, setDeployMode] = useState<'git' | 'manual'>('git');
  const [advice, setAdvice] = useState<AIAdvice[]>([]);

  const handleDeploy = () => {
    const newProj: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProjectName || 'new-app',
      repo: deployMode === 'git' ? 'github.com/user/repo' : 'manual-upload',
      status: 'building',
      url: `${newProjectName}.nova.app`,
      lastDeployed: 'Just now',
      framework: 'react',
      traffic: 0
    };
    setProjects([newProj, ...projects]);
    setIsModalOpen(false);
    setActiveTab('deployments');
    setTimeout(() => {
      setProjects(prev => prev.map(p => p.id === newProj.id ? { ...p, status: 'online' } : p));
    }, 8000);
  };

  useEffect(() => {
    if (activeTab === 'ai-tools' && advice.length === 0) {
      getDeploymentAdvice(projects[0].name, projects[0].framework).then(setAdvice);
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen flex bg-slate-950">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Your Projects</h1>
                <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-bold transition-all">
                  + New Project
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(p => <ProjectCard key={p.id} project={p} onClick={() => setActiveTab('deployments')} />)}
              </div>
            </div>
          )}
          {activeTab === 'deployments' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold text-white">Live Build Logs</h1>
              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 font-mono text-xs overflow-y-auto min-h-[400px]">
                <BuildLogs mode={projects[0]?.repo === 'manual-upload' ? 'manual' : 'git'} />
              </div>
            </div>
          )}
          {activeTab === 'analytics' && <AnalyticsView />}
          {activeTab === 'ai-tools' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {advice.map((item, i) => (
                <div key={i} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
                  <span className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-bold ${item.impact === 'high' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{item.impact} IMPACT</span>
                  <h4 className="text-lg font-bold text-white mb-3">{item.title}</h4>
                  <p className="text-slate-400 text-sm">{item.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-8 relative">
            <h2 className="text-2xl font-bold text-white mb-6">Create New Project</h2>
            <div className="space-y-4">
              <input 
                type="text" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} 
                placeholder="App Name" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white" 
              />
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button onClick={() => setDeployMode('git')} className={`flex-1 py-2 rounded-lg text-xs font-bold ${deployMode === 'git' ? 'bg-indigo-600' : 'text-slate-400'}`}>GitHub</button>
                <button onClick={() => setDeployMode('manual')} className={`flex-1 py-2 rounded-lg text-xs font-bold ${deployMode === 'manual' ? 'bg-indigo-600' : 'text-slate-400'}`}>Manual Upload</button>
              </div>
              <button onClick={handleDeploy} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold mt-4">Launch Deployment</button>
              <button onClick={() => setIsModalOpen(false)} className="w-full text-slate-500 text-sm mt-2">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
