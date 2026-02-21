import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Star, 
  TrendingUp, 
  Film, 
  User, 
  RefreshCw, 
  Info,
  ChevronRight,
  BarChart3,
  Play
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Movie, Rating, ModelMetrics, Prediction } from './types';
import { MOVIES, INITIAL_RATINGS } from './data/mockData';
import { RecommenderEngine } from './services/recommender';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeUserId, setActiveUserId] = useState<number>(1);
  const [ratings, setRatings] = useState<Rating[]>(INITIAL_RATINGS);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [recommendations, setRecommendations] = useState<Prediction[]>([]);
  const [isTraining, setIsTraining] = useState(false);
  const [history, setHistory] = useState<{ iter: number; rmse: number }[]>([]);

  // Initialize engine
  const engine = useMemo(() => new RecommenderEngine(12), []);

  const trainModel = () => {
    setIsTraining(true);
    // Simulate training delay for UX
    setTimeout(() => {
      const results = engine.train(ratings);
      setMetrics(results);
      
      const userRatedIds = ratings
        .filter(r => r.userId === activeUserId)
        .map(r => r.movieId);
      
      const recs = engine.getRecommendations(
        activeUserId, 
        MOVIES.map(m => m.id), 
        userRatedIds
      );
      
      setRecommendations(recs);
      
      // Update chart history (simulated progress)
      const newHistory = Array.from({ length: 10 }, (_, i) => ({
        iter: (history.length * 10) + (i + 1) * 10,
        rmse: results.rmse + (Math.random() * 0.1 * (10 - i) / 10)
      }));
      setHistory(prev => [...prev, ...newHistory].slice(-50));
      
      setIsTraining(false);
    }, 800);
  };

  useEffect(() => {
    trainModel();
  }, [activeUserId, ratings]);

  const handleRate = (movieId: number, rating: number) => {
    const newRating: Rating = {
      userId: activeUserId,
      movieId,
      rating,
      timestamp: Date.now()
    };
    
    setRatings(prev => {
      const filtered = prev.filter(r => !(r.userId === activeUserId && r.movieId === movieId));
      return [...filtered, newRating];
    });
  };

  const activeUserRatings = ratings.filter(r => r.userId === activeUserId);
  const ratedMovies = useMemo(() => {
    return activeUserRatings.map(r => {
      const movie = MOVIES.find(m => m.id === r.movieId)!;
      return { ...movie, userRating: r.rating };
    });
  }, [activeUserRatings]);

  const recommendedMovies = useMemo(() => {
    return recommendations.slice(0, 6).map(rec => {
      const movie = MOVIES.find(m => m.id === rec.movieId)!;
      return { ...movie, predictedRating: rec.predictedRating };
    });
  }, [recommendations]);

  return (
    <div className="min-h-screen bg-[#0F0F12] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Play className="w-5 h-5 text-black fill-current" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">CineMatch <span className="text-emerald-500">AI</span></h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              <User className="w-4 h-4 text-zinc-400" />
              <select 
                value={activeUserId}
                onChange={(e) => setActiveUserId(Number(e.target.value))}
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5].map(id => (
                  <option key={id} value={id} className="bg-[#1A1A1E]">User {id}</option>
                ))}
              </select>
            </div>
            <button 
              onClick={trainModel}
              disabled={isTraining}
              className="p-2 hover:bg-white/5 rounded-full transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn("w-5 h-5 text-zinc-400", isTraining && "animate-spin")} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recommendations & Ratings */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Recommendations Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <h2 className="text-lg font-medium">Predicted for You</h2>
              </div>
              <span className="text-xs text-zinc-500 uppercase tracking-widest font-semibold">Based on your taste</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {recommendedMovies.map((movie) => (
                <div 
                  key={movie.id}
                  className="group bg-white/[0.03] border border-white/5 rounded-2xl p-5 hover:bg-white/[0.06] hover:border-emerald-500/30 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Film className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div className="flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-md">
                      <Star className="w-3 h-3 text-emerald-500 fill-current" />
                      <span className="text-xs font-bold text-emerald-500">{movie.predictedRating.toFixed(1)}</span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-zinc-100 mb-1 line-clamp-1">{movie.title}</h3>
                  <p className="text-xs text-zinc-500 mb-4">{movie.genres.join(', ')} • {movie.year}</p>
                  
                  <div className="flex items-center gap-1 pt-2 border-t border-white/5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRate(movie.id, star)}
                        className="p-1 hover:scale-125 transition-transform text-zinc-700 hover:text-emerald-500"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Your Ratings Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-medium">Your Recent Ratings</h2>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Movie</th>
                    <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Genres</th>
                    <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Your Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {ratedMovies.slice(0, 8).map((movie) => (
                    <tr key={movie.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-zinc-200">{movie.title}</div>
                        <div className="text-xs text-zinc-500">{movie.year}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {movie.genres.map(g => (
                            <span key={g} className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded border border-white/10 text-zinc-400">{g}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                          <span className="font-mono text-sm">{movie.userRating.toFixed(1)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {ratedMovies.length === 0 && (
                <div className="p-12 text-center text-zinc-500 italic">No ratings yet. Start rating movies to see recommendations!</div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Model Performance & Stats */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Model Metrics Card */}
          <div className="bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-500" />
                <h2 className="font-semibold">Model Performance</h2>
              </div>
              <div className="px-2 py-1 bg-emerald-500/20 rounded text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Live</div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                <p className="text-xs text-zinc-500 mb-1">RMSE</p>
                <p className="text-2xl font-mono font-bold text-emerald-400">{metrics?.rmse.toFixed(4) || '0.0000'}</p>
              </div>
              <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                <p className="text-xs text-zinc-500 mb-1">MAE</p>
                <p className="text-2xl font-mono font-bold text-zinc-300">{metrics?.mae.toFixed(4) || '0.0000'}</p>
              </div>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="colorRmse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis 
                    dataKey="iter" 
                    hide 
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    hide
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="rmse" 
                    stroke="#10b981" 
                    fillOpacity={1} 
                    fill="url(#colorRmse)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-center text-zinc-500 mt-2 uppercase tracking-widest">Training Loss (RMSE) over Iterations</p>
          </div>

          {/* Info Card */}
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-4 h-4 text-zinc-400" />
              <h3 className="text-sm font-semibold">How it works</h3>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">
              We use <span className="text-zinc-200">Matrix Factorization</span> with Stochastic Gradient Descent. 
              The model decomposes the user-movie rating matrix into low-dimensional latent factors representing hidden features (like genre preference or mood).
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs text-zinc-500">
                <ChevronRight className="w-3 h-3 mt-0.5 text-emerald-500" />
                <span>Collaborative filtering approach</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-zinc-500">
                <ChevronRight className="w-3 h-3 mt-0.5 text-emerald-500" />
                <span>Latent factor dimensionality: 12</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-zinc-500">
                <ChevronRight className="w-3 h-3 mt-0.5 text-emerald-500" />
                <span>Regularization to prevent overfitting</span>
              </li>
            </ul>
          </div>

          {/* Dataset Stats */}
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
            <h3 className="text-sm font-semibold mb-4">Dataset Overview</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-zinc-500">Total Movies</span>
                <span className="text-sm font-mono">{MOVIES.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-zinc-500">Total Ratings</span>
                <span className="text-sm font-mono">{ratings.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-zinc-500">Sparsity</span>
                <span className="text-sm font-mono">{(1 - ratings.length / (5 * MOVIES.length)).toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
