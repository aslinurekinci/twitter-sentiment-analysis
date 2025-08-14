'use client';

import { useState } from 'react';
import Image from 'next/image';

interface AnalysisResult {
  keyword: string;
  dataset: string;
  total_tweets: number;
  sentiment_distribution: { [key: string]: number };
  top_users: { [key: string]: any };
  wordcloud: string;
  sentiment_chart: string;
  summary: string;
  sample_tweets: Array<{ user: string; text: string }>;
}

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!keyword.trim()) {
      setError('Lütfen bir anahtar kelime girin');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword: keyword.trim() }),
      });

      if (!response.ok) {
        throw new Error('Analiz sırasında bir hata oluştu');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Bağlantı hatası. Backend sunucusunun çalıştığından emin olun.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-400/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-400/10 to-pink-600/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      {/* Header */}
      <header className="relative bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b border-white/20 dark:border-gray-700/50 shadow-lg shadow-blue-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/25 transform hover:scale-105 transition-all duration-300">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 dark:from-white dark:to-blue-300 bg-clip-text text-transparent">
                  Twitter Sentiment Analizi
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Gelişmiş AI ile duygu analizi</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/20 border border-white/20 dark:border-gray-700/50 p-10 mb-10 transform hover:shadow-3xl hover:shadow-blue-500/30 transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5 rounded-3xl"></div>
          <div className="relative text-center mb-10">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-6">
              Tweet Duygu Analizi
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-xl leading-relaxed max-w-2xl mx-auto">
              Yapay zeka destekli analiz ile Twitter verilerindeki duygu dağılımını keşfedin ve detaylı içgörüler elde edin
            </p>
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="flex-1 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-2xl blur opacity-75"></div>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  placeholder="Örn: teknoloji, spor, müzik, sanat..."
                  className="relative w-full px-8 py-5 text-lg bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 rounded-2xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500/50 dark:text-white transition-all duration-300 shadow-xl shadow-blue-500/10 placeholder-gray-500 dark:placeholder-gray-400"
                  disabled={loading}
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={loading || !keyword.trim()}
                className="relative px-10 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 disabled:from-gray-400 disabled:via-gray-500 disabled:to-gray-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/40 disabled:scale-100 disabled:cursor-not-allowed shadow-xl shadow-blue-500/25 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center space-x-3">
                  {loading ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-lg">Analiz Ediliyor...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-lg">✨ Analiz Et</span>
                    </>
                  )}
                </div>
              </button>
            </div>

            {error && (
                <div className="mt-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-700/50 rounded-2xl shadow-lg shadow-red-500/10 backdrop-blur-sm">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">⚠</span>
                    </div>
                    <p className="text-red-700 dark:text-red-300 font-medium">{error}</p>
                  </div>
                </div>
              )}
           </div>
         </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-8">
            {/* Summary Card */}
             <div className="relative bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-emerald-500/20 border border-white/20 dark:border-gray-700/50 p-10 overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-3xl"></div>
               <div className="relative">
                 <div className="flex items-center justify-between mb-8">
                   <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent flex items-center">
                     <span className="mr-4 text-4xl">📊</span> Analiz Özeti
                   </h3>
                   <div className="flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/30 px-4 py-2 rounded-full">
                     <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
                     <span className="text-emerald-700 dark:text-emerald-300 font-medium text-sm">Analiz Tamamlandı</span>
                   </div>
                 </div>
                 
                 <div className="bg-gradient-to-br from-white/70 to-emerald-50/70 dark:from-gray-900/70 dark:to-gray-800/70 backdrop-blur-sm rounded-2xl p-8 shadow-inner border border-emerald-200/30 dark:border-emerald-700/30">
                   <div className="space-y-6">
                     {result.summary.split('\n').filter(line => line.trim()).map((paragraph, index) => {
                       if (paragraph.includes('anahtar kelimesi için')) {
                         const parts = paragraph.split(' ');
                         const keywordIndex = parts.findIndex(word => word.includes('\''));
                         const keyword = parts[keywordIndex];
                         const tweetCount = parts.find(word => /\d+/.test(word) && word !== keyword);
                         
                         return (
                           <div key={index} className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-xl p-6 border-l-4 border-emerald-500">
                             <div className="flex items-center space-x-4 mb-3">
                               <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                                 <span className="text-white text-xl">🔍</span>
                               </div>
                               <div>
                                 <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
                                   Anahtar Kelime: <span className="text-emerald-600 dark:text-emerald-400">{keyword}</span>
                                 </p>
                                 <p className="text-sm text-gray-600 dark:text-gray-400">
                                   {tweetCount} tweet analiz edildi
                                 </p>
                               </div>
                             </div>
                           </div>
                         );
                       }
                       
                       if (paragraph.includes('Genel duygu:')) {
                         const sentimentMatch = paragraph.match(/%([\d.]+) pozitif, %([\d.]+) negatif, %([\d.]+) nötr/);
                         if (sentimentMatch) {
                           const [, positive, negative, neutral] = sentimentMatch;
                           return (
                             <div key={index} className="grid grid-cols-3 gap-4">
                               <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 text-center border border-green-200/30">
                                 <div className="text-2xl mb-2">😊</div>
                                 <div className="text-2xl font-bold text-green-600 dark:text-green-400">%{positive}</div>
                                 <div className="text-sm text-gray-600 dark:text-gray-400">Pozitif</div>
                               </div>
                               <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-4 text-center border border-red-200/30">
                                 <div className="text-2xl mb-2">😞</div>
                                 <div className="text-2xl font-bold text-red-600 dark:text-red-400">%{negative}</div>
                                 <div className="text-sm text-gray-600 dark:text-gray-400">Negatif</div>
                               </div>
                               <div className="bg-gradient-to-br from-gray-500/20 to-slate-500/20 rounded-xl p-4 text-center border border-gray-200/30">
                                 <div className="text-2xl mb-2">😐</div>
                                 <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">%{neutral}</div>
                                 <div className="text-sm text-gray-600 dark:text-gray-400">Nötr</div>
                               </div>
                             </div>
                           );
                         }
                       }
                       
                       if (paragraph.includes('En aktif kullanıcılar')) {
                         const userMatch = paragraph.match(/arasında ([^\s]+) öne çıkıyor/);
                         const topUser = userMatch ? userMatch[1] : 'N/A';
                         
                         return (
                           <div key={index} className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-xl p-6 border-l-4 border-orange-500">
                             <div className="flex items-center space-x-4">
                               <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-600 rounded-full flex items-center justify-center">
                                 <span className="text-white text-xl">👑</span>
                               </div>
                               <div>
                                 <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
                                   En Aktif Kullanıcı
                                 </p>
                                 <p className="text-orange-600 dark:text-orange-400 font-semibold">
                                   @{topUser}
                                 </p>
                               </div>
                             </div>
                           </div>
                         );
                       }
                       
                       return (
                         <p key={index} className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                           {paragraph}
                         </p>
                       );
                     })}
                   </div>
                 </div>
               </div>
             </div>

            {/* Stats Grid */}
             <div className="flex justify-center">
               <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-500/20 border border-white/20 dark:border-gray-700/50 p-8 transform hover:scale-105 hover:shadow-3xl hover:shadow-blue-500/30 transition-all duration-300 overflow-hidden max-w-md">
                 <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-2xl"></div>
                 <div className="relative flex items-center justify-between">
                   <div>
                     <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                       Toplam Tweet
                     </p>
                     <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                       {result.total_tweets.toLocaleString()}
                     </p>
                   </div>
                   <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/30 transform rotate-3">
                     <span className="text-white text-2xl">📊</span>
                   </div>
                 </div>
               </div>
             </div>

            {/* Charts Grid */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               {/* Sentiment Chart */}
               {result.sentiment_chart && (
                 <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-500/20 border border-white/20 dark:border-gray-700/50 p-10 transform hover:scale-105 hover:shadow-3xl hover:shadow-purple-500/30 transition-all duration-500 overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-3xl"></div>
                   <div className="relative">
                     <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-8 flex items-center">
                       <span className="mr-3">📈</span> Duygu Dağılımı
                     </h3>
                     <div className="flex justify-center bg-white/50 dark:bg-gray-900/50 rounded-2xl p-6 shadow-inner">
                       <Image
                         src={result.sentiment_chart}
                         alt="Duygu Dağılımı Grafiği"
                         width={400}
                         height={300}
                         className="rounded-xl shadow-lg"
                       />
                     </div>
                   </div>
                 </div>
               )}

               {/* Word Cloud */}
               {result.wordcloud && (
                 <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-500/20 border border-white/20 dark:border-gray-700/50 p-10 transform hover:scale-105 hover:shadow-3xl hover:shadow-indigo-500/30 transition-all duration-500 overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-blue-500/5 rounded-3xl"></div>
                   <div className="relative">
                     <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-8 flex items-center">
                       <span className="mr-3">☁️</span> Kelime Bulutu
                     </h3>
                     <div className="flex justify-center bg-white/50 dark:bg-gray-900/50 rounded-2xl p-6 shadow-inner">
                       <Image
                         src={result.wordcloud}
                         alt="Kelime Bulutu"
                         width={400}
                         height={200}
                         className="rounded-xl shadow-lg"
                       />
                     </div>
                   </div>
                 </div>
               )}
             </div>

            {/* Top Users and Sample Tweets Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Top Users */}
                {result.top_users && Object.keys(result.top_users).length > 0 && (
                  <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-orange-500/20 border border-white/20 dark:border-gray-700/50 p-10 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-yellow-500/5 rounded-3xl"></div>
                    <div className="relative">
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent mb-8 flex items-center">
                        <span className="mr-3">👑</span> En Aktif Kullanıcılar
                      </h3>
                      <div className="space-y-4">
                        {Object.entries(result.top_users).slice(0, 5).map(([username, stats], index) => (
                          <div
                            key={username}
                            className="relative bg-gradient-to-r from-white/60 to-orange-50/60 dark:from-gray-700/60 dark:to-gray-800/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg shadow-orange-500/10 transform hover:scale-102 hover:shadow-xl hover:shadow-orange-500/20 transition-all duration-300"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-yellow-500/5 rounded-2xl"></div>
                            <div className="relative flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-600 rounded-full shadow-lg">
                                  <span className="text-white font-bold text-lg">#{index + 1}</span>
                                </div>
                                <div>
                                  <p className="font-bold text-gray-800 dark:text-gray-200 text-lg">
                                    @{username}
                                  </p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {(stats as any).text} tweet
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center space-x-4 text-sm">
                                  <div className="flex items-center space-x-1">
                                    <span className="text-blue-500">🔄</span>
                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                      {((stats as any).retweet_count || 0).toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-red-500">❤️</span>
                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                      {((stats as any).favorite_count || 0).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sample Tweets */}
                {result.sample_tweets && result.sample_tweets.length > 0 && (
                  <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-cyan-500/20 border border-white/20 dark:border-gray-700/50 p-10 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-teal-500/5 rounded-3xl"></div>
                    <div className="relative">
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent mb-8 flex items-center">
                        <span className="mr-3">🐦</span> Örnek Tweetler
                      </h3>
                      <div className="space-y-6">
                        {result.sample_tweets.map((tweet, index) => (
                          <div
                            key={index}
                            className="relative bg-gradient-to-r from-white/60 to-gray-50/60 dark:from-gray-700/60 dark:to-gray-800/60 backdrop-blur-sm rounded-2xl p-6 border-l-4 border-gradient-to-b from-blue-500 to-purple-600 shadow-lg shadow-blue-500/10 transform hover:scale-102 hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-300"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl"></div>
                            <div className="relative">
                              <p className="text-gray-800 dark:text-gray-200 mb-4 text-lg leading-relaxed">
                                "{tweet.text}"
                              </p>
                              <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <span className="text-white text-sm">👤</span>
                                </div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                  {tweet.user}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
          </div>
        )}
      </main>
    </div>
  );
}
