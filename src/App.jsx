import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, Legend, AreaChart, Area } from 'recharts';

// --- App Context for State Management ---
const AppContext = createContext();

// --- Main App Component ---
export default function AquaSenseApp() {
    // --- Global State Management ---
    const [user, setUser] = useState(null); // No user initially
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [route, setRoute] = useState("splash"); // splash | login | signup | dashboard | etc.
    const [theme, setTheme] = useState('light');
    const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
    
    // --- Dummy Data & Test State ---
    const [currentTest, setCurrentTest] = useState(null);
    const [liveProgress, setLiveProgress] = useState(0);
    const timerRef = useRef(null);

    const [history, setHistory] = useState([
        { id: 1, date: "2025-09-25T10:30:00Z", location: "River Ganga - Varanasi", count: 12500, polymer: "PE 72%", sampleType: "River", status: 'completed', sizeDistribution: generateSizeDistribution(), polymerBreakdown: generatePolymerBreakdown(), opticalSignature: generateOpticalSignature() },
        { id: 2, date: "2025-09-23T14:00:00Z", location: "Lake X - Pune", count: 9800, polymer: "PP 65%", sampleType: "Lake", status: 'completed', sizeDistribution: generateSizeDistribution(), polymerBreakdown: generatePolymerBreakdown(), opticalSignature: generateOpticalSignature() },
        { id: 3, date: "2025-09-22T09:00:00Z", location: "Tap Water - Howrah", count: 350, polymer: "PET 40%", sampleType: "Tap Water", status: 'completed', sizeDistribution: generateSizeDistribution(), polymerBreakdown: generatePolymerBreakdown(), opticalSignature: generateOpticalSignature() },
        { id: 4, date: "2025-09-20T18:00:00Z", location: "Wastewater Plant B", count: 25000, polymer: "PE 85%", sampleType: "Wastewater", status: 'completed', sizeDistribution: generateSizeDistribution(), polymerBreakdown: generatePolymerBreakdown(), opticalSignature: generateOpticalSignature() },
    ]);
    
    // --- Dummy Authentication Functions ---
    const login = (email) => {
        setUser({ email });
        showToast('Logged in successfully!', 'success');
        setRoute('dashboard');
    };

    const logout = () => {
        setUser(null);
        showToast('Logged out successfully', 'info');
        setRoute('login');
    };

    // --- Splash Screen Effect ---
    useEffect(() => {
        const splashTimer = setTimeout(() => {
            setIsAuthReady(true);
        }, 1500);
        return () => clearTimeout(splashTimer);
    }, []);

    // --- Routing Logic ---
    useEffect(() => {
        if (isAuthReady) {
            setRoute(user ? "dashboard" : "login");
        }
    }, [isAuthReady, user]);
    
    // --- Theme Effect ---
    useEffect(() => {
        document.documentElement.className = theme;
    }, [theme]);
    
    // --- Helper Functions ---
    function generateSizeDistribution() { return [ { name: '10-20µm', value: Math.floor(Math.random() * 50) }, { name: '20-40µm', value: Math.floor(Math.random() * 200) }, { name: '40-60µm', value: Math.floor(Math.random() * 300) }, { name: '60-80µm', value: Math.floor(Math.random() * 200) }, { name: '80-100µm', value: Math.floor(Math.random() * 100) }]; }
    function generatePolymerBreakdown() { return [ { name: 'PE', value: 72 }, { name: 'PP', value: 18 }, { name: 'PET', value: 6 }, { name: 'Others', value: 4 } ]; }
    function generateOpticalSignature() { return Array.from({length: 20}, (_, i) => ({ wavelength: 400 + i * 20, absorbance: Math.random() * 0.8 + 0.1 })); }


    // --- Dummy Test Flow ---
    const startTest = ({ sampleName, sampleType, location }) => {
        const test = { id: Date.now(), sampleName, sampleType, location, startedAt: new Date().toISOString(), progress: 0, status: 'running' };
        setCurrentTest(test);
        setLiveProgress(0);
        setRoute("live");
        
        timerRef.current = setInterval(() => {
            setLiveProgress(p => {
                const newProgress = Math.min(100, p + Math.floor(Math.random() * 8) + 2);
                if (newProgress >= 100) {
                    clearInterval(timerRef.current);
                    const result = {
                        ...test,
                        status: 'completed',
                        date: new Date().toISOString(),
                        count: Math.floor(5000 + Math.random() * 12000),
                        avgSize: Math.floor(20 + Math.random() * 100),
                        polymer: `PE ${Math.floor(40 + Math.random() * 40)}%`,
                        sizeDistribution: generateSizeDistribution(),
                        polymerBreakdown: generatePolymerBreakdown(),
                        opticalSignature: generateOpticalSignature(),
                    };
                    setHistory(h => [result, ...h]);
                    setCurrentTest(result);
                    setRoute("results");
                }
                return newProgress;
            });
        }, 800);
    };

    const cancelTest = () => {
        clearInterval(timerRef.current);
        setCurrentTest(null);
        setLiveProgress(0);
        setRoute("dashboard");
    };

    const showToast = (message, type = 'info') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'info' }), 3000);
    };

    const appContextValue = {
        route, setRoute, theme, setTheme, user,
        showToast, isAuthReady, login, logout,
        history, startTest, cancelTest, currentTest, liveProgress
    };
    
    if (!isAuthReady) {
        return <SplashScreen />;
    }
    
    // Render auth pages or main app layout
    return (
        <AppContext.Provider value={appContextValue}>
            {!user ? (
                <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
                   {route === 'login' && <Login />}
                   {route === 'signup' && <Signup />}
                </div>
            ) : (
                <Layout>
                    <PageContent />
                </Layout>
            )}
            <Toast message={toast.message} type={toast.type} show={toast.show} />
        </AppContext.Provider>
    );
}

// --- UI Components ---

const PageContent = () => {
    const { route } = useContext(AppContext);
    switch (route) {
        case 'dashboard': return <Dashboard />;
        case 'setup': return <TestSetup />;
        case 'live': return <LiveTest />;
        case 'results': return <TestResults />;
        case 'history': return <TestHistory />;
        case 'analytics': return <Analytics />;
        case 'settings': return <Settings />;
        default: return <Dashboard />;
    }
};

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
            <Sidebar />
            <main className="flex-1 flex flex-col overflow-hidden">
                <TopBar />
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </div>
                <BottomNav />
            </main>
        </div>
    );
};

const SplashScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-sky-500">
        <div className="text-white text-center">
            <WaterDropIcon className="w-24 h-24 mx-auto animate-pulse" />
            <h1 className="text-4xl font-bold mt-4 tracking-wider">AquaSense Pro</h1>
            <p className="mt-2 text-sky-100">Real-time water purity analysis.</p>
        </div>
    </div>
);


const TopBar = () => {
    const { user } = useContext(AppContext);
    const [connected, setConnected] = useState(false);
    const [battery, setBattery] = useState(82);

    useEffect(() => {
        if (connected) {
            const id = setInterval(() => setBattery((b) => Math.max(10, b - 1)), 20000);
            return () => clearInterval(id);
        }
    }, [connected]);
    
    const getGreeting = () => {
        const hours = new Date().getHours();
        if (hours < 12) return 'Good Morning';
        if (hours < 18) return 'Good Afternoon';
        return 'Good Evening';
    }

    return (
        <header className="flex-shrink-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between z-10">
            <h1 className="text-lg font-semibold hidden sm:block">
                {getGreeting()}
                {user?.email ? `, ${user.email.split('@')[0]}` : ''}!
            </h1>
             <div className="flex items-center gap-4 text-sm">
                 {connected && <SunIcon className="w-5 h-5 text-yellow-500 animate-spin-slow" />}
                <div 
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-colors ${connected ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' : 'bg-slate-100 dark:bg-slate-700'}`}
                    onClick={() => setConnected(!connected)}
                >
                    {connected ? <SignalIcon className="w-4 h-4" /> : <SignalSlashIcon className="w-4 h-4"/>}
                    <span className="font-medium">{connected ? "Connected" : "Offline"}</span>
                </div>
                <div className="flex items-center gap-2">
                    <BatteryIcon level={battery} className="w-5 h-5" />
                    <span className="font-medium">{battery}%</span>
                </div>
            </div>
        </header>
    );
};


const Sidebar = () => {
    const { route, setRoute } = useContext(AppContext);
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <HomeIcon /> },
        { id: 'setup', label: 'New Test', icon: <FlaskIcon /> },
        { id: 'history', label: 'History', icon: <HistoryIcon /> },
        { id: 'analytics', label: 'Analytics', icon: <ChartBarIcon /> },
        { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
    ];

    return (
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
            <div className="h-16 flex items-center px-6 gap-3">
                <WaterDropIcon className="w-8 h-8 text-sky-500" />
                <span className="text-xl font-bold tracking-wide">AquaSense</span>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2">
                {navItems.map(item => (
                    <a
                        key={item.id}
                        href="#"
                        onClick={(e) => { e.preventDefault(); setRoute(item.id); }}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                            route === item.id 
                                ? 'bg-sky-500 text-white shadow' 
                                : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                    >
                        {React.cloneElement(item.icon, { className: 'w-5 h-5' })}
                        {item.label}
                    </a>
                ))}
            </nav>
        </aside>
    );
};

const BottomNav = () => {
    const { route, setRoute } = useContext(AppContext);
     const navItems = [
        { id: 'dashboard', icon: <HomeIcon /> },
        { id: 'setup', icon: <FlaskIcon /> },
        { id: 'history', icon: <HistoryIcon /> },
        { id: 'analytics', icon: <ChartBarIcon /> },
        { id: 'settings', icon: <SettingsIcon /> },
    ];

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700 flex justify-around z-10">
            {navItems.map(item => (
                <a
                    key={item.id}
                    href="#"
                    onClick={(e) => { e.preventDefault(); setRoute(item.id); }}
                    className={`flex-1 flex justify-center items-center p-4 transition-colors ${
                        route === item.id ? 'text-sky-500' : 'text-slate-500'
                    }`}
                >
                    {React.cloneElement(item.icon, { className: 'w-6 h-6' })}
                </a>
            ))}
        </nav>
    );
};


// --- Pages ---
const AuthLayout = ({ title, children }) => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center mb-8">
            <WaterDropIcon className="w-16 h-16 mx-auto text-sky-500" />
            <h1 className="text-3xl font-bold mt-4 tracking-wider">AquaSense Pro</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">{title}</p>
        </div>
        <div className="w-full max-w-sm p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg">
            {children}
        </div>
    </div>
);

const Login = () => {
    const { setRoute, showToast, login } = useContext(AppContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);

        // Dummy validation
        if (!email || !password) {
            showToast('Please enter email and password', 'error');
            setLoading(false);
            return;
        }
        
        if (password !== 'password') {
            showToast('Incorrect password. Hint: it\'s "password"', 'error');
            setLoading(false);
            return;
        }

        setTimeout(() => {
            login(email);
            setLoading(false);
        }, 1000);
    };

    return (
        <AuthLayout title="Sign in to your account">
            <form onSubmit={handleLogin} className="space-y-6">
                <div>
                    <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                    <input type="password" placeholder="Password (try 'password')" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 transition disabled:bg-sky-300">
                    {loading ? 'Signing In...' : 'Sign In'}
                </button>
                <p className="text-center text-sm text-slate-500">
                    Don't have an account? <a href="#" onClick={(e) => {e.preventDefault(); setRoute('signup')}} className="font-medium text-sky-500 hover:underline">Sign up</a>
                </p>
            </form>
        </AuthLayout>
    );
};

const Signup = () => {
    const { setRoute, showToast, login } = useContext(AppContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = (e) => {
        e.preventDefault();
        setLoading(true);

        if (!email || !password || !confirmPassword) {
            showToast("Please fill all fields.", "error");
            setLoading(false);
            return;
        }
        if (password !== confirmPassword) {
            showToast("Passwords don't match", "error");
            setLoading(false);
            return;
        }

        setTimeout(() => {
            login(email);
            setLoading(false);
        }, 1000);
    };

    return (
        <AuthLayout title="Create a new account">
            <form onSubmit={handleSignup} className="space-y-6">
                <div>
                     <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                     <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                    <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 transition disabled:bg-sky-300">
                     {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
                 <p className="text-center text-sm text-slate-500">
                    Already have an account? <a href="#" onClick={(e) => {e.preventDefault(); setRoute('login')}} className="font-medium text-sky-500 hover:underline">Sign in</a>
                </p>
            </form>
        </AuthLayout>
    );
};

const Dashboard = () => {
    const { setRoute, history } = useContext(AppContext);
    const recentTests = history.slice(0, 3);
    
    const completedTests = history.filter(t => t.status === 'completed');
    const total = completedTests.length;
    const avgCount = total > 0 ? completedTests.reduce((sum, t) => sum + t.count, 0) / total : 0;
    const highRisk = completedTests.length > 0 ? completedTests.reduce((max, t) => t.count > max.count ? t : max, completedTests[0]) : null;
    const stats = { total, avgCount: Math.round(avgCount), highRisk };

    return (
        <div className="space-y-6 pb-20 md:pb-0">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 p-6 bg-gradient-to-br from-sky-500 to-cyan-400 text-white rounded-2xl shadow-lg flex flex-col justify-between">
                    <div>
                        <h2 className="text-xl font-bold">Start a New Analysis</h2>
                        <p className="text-sm text-sky-100 mt-1">Begin collecting real-time data on microplastic contamination.</p>
                    </div>
                    <button 
                        onClick={() => setRoute('setup')}
                        className="mt-4 w-full sm:w-auto self-start px-6 py-3 bg-white text-sky-600 font-semibold rounded-lg shadow-md hover:bg-sky-50 transition-transform hover:scale-105"
                    >
                        Start New Test
                    </button>
                </div>
                <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm space-y-4">
                     <h3 className="font-semibold">Quick Stats</h3>
                     <div className="flex items-center gap-4">
                         <div className="p-3 bg-sky-100 dark:bg-sky-900/50 rounded-lg"><BeakerIcon className="w-6 h-6 text-sky-500"/></div>
                         <div>
                             <div className="text-2xl font-bold">{stats.total}</div>
                             <div className="text-xs text-slate-500 dark:text-slate-400">Completed Tests</div>
                         </div>
                     </div>
                     <div className="flex items-center gap-4">
                          <div className="p-3 bg-teal-100 dark:bg-teal-900/50 rounded-lg"><WaveIcon className="w-6 h-6 text-teal-500"/></div>
                         <div>
                             <div className="text-2xl font-bold">{stats.avgCount} <span className="text-sm">/L</span></div>
                             <div className="text-xs text-slate-500 dark:text-slate-400">Avg. Particle Count</div>
                         </div>
                     </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold text-lg">Recent Tests</h3>
                    <div className="mt-4 space-y-3">
                        {recentTests.length > 0 ? recentTests.map(test => (
                            <div key={test.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                <div>
                                    <div className="font-medium">{test.location}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                        {new Date(test.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold">{test.count || '...'} particles/L</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{test.polymer || '...'}</div>
                                </div>
                            </div>
                        )) : <p className="text-sm text-slate-500 text-center py-4">No recent tests found.</p>}
                    </div>
                </div>
                <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold text-lg">Alerts & Insights</h3>
                    {stats.highRisk ? (
                         <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/40 border-l-4 border-amber-400 rounded-r-lg">
                            <div className="flex items-start gap-3">
                                <AlertTriangleIcon className="w-5 h-5 text-amber-500 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold text-amber-800 dark:text-amber-300">High Concentration Alert</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                                        Highest reading of <span className="font-bold">{stats.highRisk.count} particles/L</span> recorded at <span className="font-bold">{stats.highRisk.location}</span>.
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                         <p className="text-sm text-slate-500 text-center py-4 mt-4">No significant alerts.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

const TestSetup = () => {
    const { setRoute, showToast, startTest } = useContext(AppContext);
    const [sampleName, setSampleName] = useState('');
    const [sampleType, setSampleType] = useState('River');
    const [location, setLocation] = useState('');

    const handleStart = () => {
        if (!sampleName || !location) {
            showToast('Please fill out Sample Name and Location.', 'error');
            return;
        }
        startTest({ sampleName, sampleType, location });
    };

    return (
        <div className="max-w-xl mx-auto space-y-6 pb-20 md:pb-0">
            <h1 className="text-2xl sm:text-3xl font-bold">New Test Setup</h1>
            <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm space-y-4">
                <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Sample Name</label>
                    <input 
                        className="w-full mt-1 p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" 
                        value={sampleName} 
                        onChange={(e) => setSampleName(e.target.value)} 
                        placeholder="e.g. Ganga River - Varanasi" 
                    />
                </div>
                <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Sample Type</label>
                    <select 
                        className="w-full mt-1 p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500 outline-none" 
                        value={sampleType} 
                        onChange={(e) => setSampleType(e.target.value)}
                    >
                        <option>River</option>
                        <option>Lake</option>
                        <option>Tap Water</option>
                        <option>Wastewater</option>
                    </select>
                </div>
                 <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Location</label>
                    <input 
                        className="w-full mt-1 p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent focus:ring-2 focus:ring-sky-500 outline-none" 
                        value={location} 
                        onChange={(e) => setLocation(e.target.value)} 
                        placeholder="Auto GPS or enter manually" 
                    />
                </div>
                <div className="pt-4 flex justify-end">
                    <button 
                        onClick={handleStart} 
                        className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition"
                    >
                        Start Analysis
                    </button>
                </div>
            </div>
        </div>
    );
};


const LiveTest = () => {
    const { setRoute, cancelTest, liveProgress } = useContext(AppContext);
    
    const liveCount = Math.floor(5000 + (liveProgress / 100) * 12000);
    const avgSize = Math.floor(20 + (liveProgress / 100) * 80);

    return (
        <div className="max-w-xl mx-auto space-y-6 pb-20 md:pb-0">
             <h1 className="text-2xl sm:text-3xl font-bold">Analysis in Progress</h1>
             <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <div className="font-semibold text-lg">Analyzing Sample...</div>
                    <div className="font-bold text-xl text-sky-500">{liveProgress}%</div>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="h-3 rounded-full bg-sky-500 transition-all duration-500" style={{ width: liveProgress + '%' }} />
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">Particle Count</div>
                        <div className="font-bold text-lg mt-1">{liveCount}/L</div>
                    </div>
                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">Avg Size</div>
                        <div className="font-bold text-lg mt-1">{avgSize} µm</div>
                    </div>
                     <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">Polymer</div>
                        <div className="font-bold text-lg mt-1">PE ~72%</div>
                    </div>
                </div>
                <div className="mt-6 flex gap-4">
                    <button className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition" onClick={cancelTest}>Cancel</button>
                    <button className="flex-1 py-3 bg-slate-200 dark:bg-slate-700 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition" onClick={() => setRoute('dashboard')}>Run in Background</button>
                </div>
             </div>
        </div>
    );
};

const TestResults = () => {
    const { setRoute, showToast, currentTest } = useContext(AppContext);
    const result = currentTest;
    const COLORS = ["#0ea5e9", "#06b6d4", "#2dd4bf", "#60a5fa", "#f97316"];
    
    if (!result || result.status !== 'completed') {
        return <div className="text-center p-10">Loading results... Or no result to show.</div>
    }

    return (
        <div className="space-y-6 pb-20 md:pb-0">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold">Analysis Complete</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{result.location}</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => showToast("Lab validation requested.")} className="px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600">
                        Request Lab Validation
                    </button>
                    <button onClick={() => setRoute('dashboard')} className="px-5 py-2.5 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 transition">
                        Done
                    </button>
                </div>
            </div>
            
            <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                     <div className="p-4">
                         <div className="text-xs uppercase text-slate-500">Particle Count</div>
                         <div className="text-3xl font-bold text-sky-500 mt-1">{result.count}<span className="text-lg">/L</span></div>
                     </div>
                     <div className="p-4">
                         <div className="text-xs uppercase text-slate-500">Avg. Size</div>
                         <div className="text-3xl font-bold mt-1">{result.avgSize}<span className="text-lg">µm</span></div>
                     </div>
                     <div className="p-4">
                         <div className="text-xs uppercase text-slate-500">Dominant Polymer</div>
                         <div className="text-3xl font-bold mt-1">{result.polymer.split(' ')[0]}</div>
                     </div>
                      <div className="p-4">
                         <div className="text-xs uppercase text-slate-500">Sample Type</div>
                         <div className="text-3xl font-bold mt-1">{result.sampleType}</div>
                     </div>
                 </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold mb-4">Polymer Breakdown</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={result.polymerBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5}>
                                {result.polymerBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                 <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold mb-4">Size Distribution</h3>
                    <ResponsiveContainer width="100%" height={250}>
                         <BarChart data={result.sizeDistribution}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)"/>
                            <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{fill: 'rgba(240,240,240,0.5)'}} />
                            <Bar dataKey="value" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
             <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                <h3 className="font-semibold mb-4">Optical Signature</h3>
                 <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={result.opticalSignature}>
                        <defs>
                            <linearGradient id="colorAbsorbance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)"/>
                        <XAxis dataKey="wavelength" unit="nm" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} label={{ value: 'Absorbance', angle: -90, position: 'insideLeft', offset: 0, style: {textAnchor: 'middle'} }}/>
                        <Tooltip />
                        <Area type="monotone" dataKey="absorbance" stroke="#8884d8" fillOpacity={1} fill="url(#colorAbsorbance)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const TestHistory = () => {
    const { history } = useContext(AppContext);
    
    const exportToCSV = () => {
        const headers = "ID,Date,Location,ParticleCount,DominantPolymer\n";
        const csvContent = history.map(h => 
            `${h.id},${new Date(h.date).toISOString()},"${h.location}",${h.count},${h.polymer}`
        ).join("\n");
        const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8,' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "aquasense_history.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="space-y-6 pb-20 md:pb-0">
             <div className="flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold">Test History</h1>
                <button onClick={exportToCSV} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600">
                    <DownloadIcon className="w-4 h-4" />
                    Export CSV
                </button>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-500 uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Location</th>
                                <th className="p-4">Date</th>
                                <th className="p-4 text-right">Count</th>
                                <th className="p-4">Dominant Polymer</th>
                                <th className="p-4 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {history.map(h => (
                                <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="p-4 font-medium">{h.location}</td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400">{new Date(h.date).toLocaleDateString()}</td>
                                    <td className="p-4 text-right font-semibold">{h.count || 'N/A'} /L</td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400">{h.polymer || 'N/A'}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                            h.status === 'completed' ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' :
                                            h.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' :
                                            'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300'
                                        }`}>
                                            {h.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const Analytics = () => {
    const { history } = useContext(AppContext);
    
    const allTests = history.filter(t => t.status === 'completed').sort((a,b) => new Date(a.date) - new Date(b.date));

    const trendData = allTests.map(t => ({
        date: new Date(t.date).toLocaleDateString('en-CA'), // YYYY-MM-DD
        count: t.count
    }));

    const byTypeData = allTests.reduce((acc, test) => {
        if (!acc[test.sampleType]) {
            acc[test.sampleType] = { totalCount: 0, numTests: 0 };
        }
        acc[test.sampleType].totalCount += test.count;
        acc[test.sampleType].numTests++;
        return acc;
    }, {});
    
    const avgByTypeChartData = Object.keys(byTypeData).map(type => ({
        name: type,
        avgCount: Math.round(byTypeData[type].totalCount / byTypeData[type].numTests),
    }));

    return (
        <div className="space-y-6 pb-20 md:pb-0">
             <h1 className="text-2xl sm:text-3xl font-bold">Analytics & Trends</h1>
             <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                 <h3 className="font-semibold mb-4">Particle Concentration Over Time</h3>
                 <ResponsiveContainer width="100%" height={300}>
                     <LineChart data={trendData}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)"/>
                         <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                         <YAxis fontSize={12} tickLine={false} axisLine={false} />
                         <Tooltip />
                         <Legend />
                         <Line type="monotone" dataKey="count" name="Particles/L" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                     </LineChart>
                 </ResponsiveContainer>
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold mb-4">Average Count by Sample Type</h3>
                    <ResponsiveContainer width="100%" height={300}>
                         <BarChart data={avgByTypeChartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)"/>
                            <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{fill: 'rgba(240,240,240,0.5)'}} />
                            <Bar dataKey="avgCount" name="Avg. Particles/L" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <h3 className="font-semibold mb-4">Test Locations</h3>
                    <div className="mt-4 h-[250px] bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                        <p className="text-slate-500">[Interactive Map View Placeholder]</p>
                    </div>
                </div>
             </div>
        </div>
    );
};

const Settings = () => {
    const { theme, setTheme, user, logout } = useContext(AppContext);

    return (
        <div className="max-w-xl mx-auto space-y-6 pb-20 md:pb-0">
            <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
            <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                <h3 className="font-semibold text-lg">Appearance</h3>
                <div className="flex justify-between items-center mt-4">
                    <p className="text-sm">Theme</p>
                    <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                        <button 
                            onClick={() => setTheme('light')} 
                            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${theme === 'light' ? 'bg-white dark:bg-slate-500 shadow-sm' : ''}`}
                        >
                            Light
                        </button>
                        <button 
                            onClick={() => setTheme('dark')}
                            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${theme === 'dark' ? 'bg-black/20 dark:bg-slate-900 shadow-sm' : ''}`}
                        >
                            Dark
                        </button>
                    </div>
                </div>
            </div>
            <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                <h3 className="font-semibold text-lg">Account</h3>
                 <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    You are signed in as:
                </p>
                <p className="mt-1 font-medium">
                    {user?.email}
                </p>
                <button 
                    onClick={logout}
                    className="mt-4 w-full sm:w-auto px-5 py-2.5 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};


// --- Helper Components ---
const Toast = ({ message, type, show }) => {
    const baseStyle = "fixed bottom-5 right-5 p-4 rounded-lg shadow-lg text-white transition-all duration-300 z-50";
    const typeStyles = {
        info: 'bg-sky-500',
        success: 'bg-green-500',
        error: 'bg-red-500',
    };
    const visibility = show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none';
    return <div className={`${baseStyle} ${typeStyles[type]} ${visibility}`}>{message}</div>;
};

// --- SVG Icons ---
const Icon = ({ children, ...props }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>;
const HomeIcon = (props) => <Icon {...props}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></Icon>;
const FlaskIcon = (props) => <Icon {...props}><path d="M10 2v7.31" /><path d="M14 9.31V2" /><path d="M4 11.69a6.93 6.93 0 0 0 1.24 3.86 6.93 6.93 0 0 0 3.86 1.24" /><path d="M20 11.69a6.93 6.93 0 0 1-1.24 3.86 6.93 6.93 0 0 1-3.86 1.24" /><path d="M10.15 21.76a3.5 3.5 0 0 1-4.3 0" /><path d="M18.15 17.92a3.5 3.5 0 0 1-4.3 0" /><path d="M14.24 16.76a3.5 3.5 0 0 0 0-4.3" /><path d="M9.76 12.46a3.5 3.5 0 0 0 0 4.3" /><path d="M12 18.1a3.5 3.5 0 0 1 4.3 0" /><path d="M7.7 13.88a3.5 3.5 0 0 1 4.3 0" /></Icon>;
const HistoryIcon = (props) => <Icon {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></Icon>;
const SettingsIcon = (props) => <Icon {...props}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></Icon>;
const WaterDropIcon = (props) => <Icon {...props} fill="currentColor"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" /></Icon>;
const SignalIcon = (props) => <Icon {...props}><path d="M2 20h.01" /><path d="M7 20v-4" /><path d="M12 20v-8" /><path d="M17 20V8" /><path d="M22 20V4" /></Icon>;
const SignalSlashIcon = (props) => <Icon {...props}><path d="M2 20h.01" /><path d="M7 20v-4" /><path d="M12 20v-8" /><path d="M17 20V8" /><path d="M22 20V4" /><path d="m2 2 20 20" /></Icon>;
const BatteryIcon = ({ level, ...props }) => (
    <Icon {...props} >
        <rect x="2" y="7" width="16" height="10" rx="2" ry="2" />
        <line x1="20" y1="11" x2="20" y2="13" />
        {level > 15 && <rect x="4" y="9" width={Math.max(0, (level - 10) / 90 * 12)} height="6" rx="1" ry="1" fill={level > 25 ? 'currentColor' : '#f87171'} />}
    </Icon>
);
const BeakerIcon = (props) => <Icon {...props}><path d="M4.5 3h15"/><path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"/><path d="M6 14h12"/></Icon>;
const WaveIcon = (props) => <Icon {...props}><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></Icon>;
const DownloadIcon = (props) => <Icon {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Icon>;
const ChartBarIcon = (props) => <Icon {...props}><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></Icon>;
const AlertTriangleIcon = (props) => <Icon {...props}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></Icon>;
const SunIcon = (props) => <Icon {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></Icon>;