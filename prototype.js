import React, { useState, useEffect } from 'react';
import { Wind, Sun, Send, Feather, X, Heart, Cloud } from 'lucide-react';

const App = () => {
  const [step, setStep] = useState('home'); // home, writing, folding, flying, sky
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState('bg-yellow-100');
  const [messages, setMessages] = useState([
    { id: 1, text: "오늘 하루도 고생 많았어. 내일은 더 밝을 거야.", color: "bg-blue-100", x: 20, y: 30, likes: 5 },
    { id: 2, text: "누구에게도 말 못했던 고민, 여기서 다 털어놓고 가요.", color: "bg-pink-100", x: 60, y: 15, likes: 12 },
    { id: 3, text: "나만의 작은 다짐: 매일 30분씩 산책하기!", color: "bg-green-100", x: 40, y: 50, likes: 8 },
    { id: 4, text: "모두가 행복해졌으면 좋겠습니다. 화이팅!", color: "bg-purple-100", x: 75, y: 45, likes: 20 },
  ]);

  const colors = [
    'bg-yellow-100', 'bg-blue-100', 'bg-pink-100', 'bg-green-100', 'bg-purple-100'
  ];

  const [skyColor, setSkyColor] = useState('from-sky-300 to-blue-200');
  
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 10) setSkyColor('from-orange-100 via-sky-200 to-blue-300');
    else if (hour >= 10 && hour < 16) setSkyColor('from-sky-400 to-blue-200');
    else if (hour >= 16 && hour < 20) setSkyColor('from-orange-200 via-pink-200 to-indigo-300');
    else setSkyColor('from-indigo-900 to-slate-800');
  }, []);

  const handleFly = () => {
    if (!content.trim()) return;

    setStep('folding');

    // 접기 완료 후 날아가기 (애니메이션 시간 고려)
    setTimeout(() => {
      setStep('flying');
    }, 2500);

    // 비행 완료 후 하늘 안착
    setTimeout(() => {
      const newMessage = {
        id: Date.now(),
        text: content,
        color: selectedColor,
        x: Math.random() * 80 + 10,
        y: Math.random() * 60 + 10,
        likes: 0
      };
      setMessages([...messages, newMessage]);
      setStep('sky');
      setContent('');
    }, 6500);
  };

  const handleLike = (id) => {
    setMessages(messages.map(m => m.id === id ? { ...m, likes: m.likes + 1 } : m));
  };

  return (
    <div className={`relative w-full h-screen overflow-hidden bg-gradient-to-b ${skyColor} transition-colors duration-[3000ms] font-sans text-slate-900`}>
      
      {/* Background clouds */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <Cloud className="absolute top-20 left-[15%] w-20 h-20 text-white animate-pulse" />
        <Cloud className="absolute top-48 right-[10%] w-32 h-32 text-white animate-bounce" style={{ animationDuration: '10s' }} />
        <Cloud className="absolute bottom-60 left-[25%] w-40 h-40 text-white animate-pulse" style={{ animationDuration: '15s' }} />
      </div>

      {/* 1. Home Screen */}
      {step === 'home' && (
        <div className="flex flex-col items-center justify-center h-full text-center px-6">
          <div className="mb-10 animate-bounce">
            <PaperPlaneIcon size={90} color="white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-6 drop-shadow-lg tracking-tight">나비 (나를 위한 비행)</h1>
          <p className="text-xl text-white/90 mb-12 drop-shadow-md font-light">
            "무거운 마음을 접어 푸른 낮하늘로 날려보내세요."
          </p>
          <div className="flex gap-6">
            <button 
              onClick={() => setStep('writing')}
              className="px-10 py-4 bg-white/20 backdrop-blur-md text-white rounded-full border border-white/40 hover:bg-white/40 transition-all text-lg font-bold shadow-xl"
            >
              마음 적기
            </button>
            <button 
              onClick={() => setStep('sky')}
              className="px-10 py-4 bg-white text-blue-500 rounded-full hover:bg-blue-50 transition-all text-lg font-bold shadow-xl"
            >
              하늘 구경
            </button>
          </div>
        </div>
      )}

      {/* 2. Writing Step */}
      {step === 'writing' && (
        <div className="flex flex-col items-center justify-center h-full animate-in fade-in zoom-in duration-700">
          <div className="relative">
             <div className={`${selectedColor} w-80 h-80 md:w-[450px] md:h-[450px] p-10 shadow-2xl transition-all flex flex-col`}>
                <div className="flex gap-3 mb-6">
                  {colors.map(c => (
                    <button 
                      key={c} 
                      onClick={() => setSelectedColor(c)}
                      className={`${c} w-8 h-8 rounded-full border border-black/5 shadow-inner ${selectedColor === c ? 'ring-2 ring-blue-400 ring-offset-2' : ''}`}
                    />
                  ))}
                </div>
                <textarea 
                  className="w-full h-full bg-transparent border-none outline-none resize-none text-gray-800 text-xl leading-relaxed placeholder:text-gray-400 font-medium"
                  placeholder="당신의 무거운 마음을 이곳에 털어놓으세요..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <div className="mt-auto flex justify-between items-center border-t border-black/5 pt-6">
                  <span className="text-sm text-gray-500 italic">Paper: Post-it</span>
                  <button 
                    onClick={handleFly}
                    disabled={!content.trim()}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-30 transition-all shadow-lg active:scale-95"
                  >
                    날려보내기 <Send size={20} />
                  </button>
                </div>
             </div>
          </div>
          <button onClick={() => setStep('home')} className="mt-16 text-white/60 hover:text-white transition-colors">나중에 할래요</button>
        </div>
      )}

      {/* 3. Folding Step (Advanced Airplane Fold Animation) */}
      {step === 'folding' && (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="relative w-80 h-80 md:w-96 md:h-96 preserve-3d flex items-center justify-center">
            {/* The main paper body that folds */}
            <div className={`airplane-fold-container ${selectedColor} relative shadow-2xl transition-all duration-1000`}>
                <div className="p-10 opacity-30 text-gray-800 text-xs overflow-hidden h-full select-none">
                  {content}
                </div>
                {/* Visual indicators for folding lines */}
                <div className="absolute inset-0 fold-overlay"></div>
            </div>
          </div>
          <p className="mt-20 text-white text-2xl font-light tracking-widest animate-pulse">정성껏 접는 중...</p>
        </div>
      )}

      {/* 4. Flying Step */}
      {step === 'flying' && (
        <div className="flex items-center justify-center h-full relative">
          <div className="z-10 flex flex-col items-center">
            <div className="animate-takeoff">
              <PaperPlaneIcon size={140} color="white" />
            </div>
            <p className="mt-12 text-white text-2xl font-light drop-shadow-md">마음이 가벼워집니다...</p>
            <div className="flex gap-6 mt-6">
               <Wind className="text-white/40 animate-wind-move" size={32} />
               <Wind className="text-white/40 animate-wind-move delay-300" size={32} />
               <Wind className="text-white/40 animate-wind-move delay-700" size={32} />
            </div>
          </div>
        </div>
      )}

      {/* 5. Sky View Step */}
      {step === 'sky' && (
        <div className="relative w-full h-full animate-in fade-in duration-1000">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-white/40 backdrop-blur-xl px-10 py-4 rounded-full border border-white/50 text-slate-800 font-bold flex items-center gap-6 z-20 shadow-2xl">
            <span className="text-lg">따뜻한 하늘 정원</span>
            <div className="w-[1px] h-6 bg-slate-800/20"></div>
            <button onClick={() => setStep('writing')} className="hover:text-blue-600 transition-colors flex items-center gap-2">
              <Feather size={20} /> 새 비행기 날리기
            </button>
          </div>

          <button onClick={() => setStep('home')} className="absolute top-10 left-10 text-white/80 hover:text-white z-20 transition-transform hover:rotate-90">
            <X size={40} />
          </button>

          <div className="w-full h-full p-20 relative">
            {messages.map((m) => (
              <div 
                key={m.id}
                className={`absolute ${m.color} p-6 w-52 md:w-64 shadow-xl rounded-md hover:scale-110 transition-all cursor-default group animate-float select-none`}
                style={{ 
                  left: `${m.x}%`, 
                  top: `${m.y}%`,
                  transform: `rotate(${Math.sin(m.id) * 8}deg)`,
                  animationDelay: `${m.id % 7}s`,
                  animationDuration: `${10 + (m.id % 5)}s`
                }}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white/50 w-8 h-8 rounded-full blur-sm group-hover:bg-yellow-200/50 transition-colors"></div>
                <p className="text-gray-800 text-base md:text-lg leading-relaxed break-words mb-4 font-medium">
                  {m.text}
                </p>
                <div className="flex justify-between items-center mt-4 border-t border-black/5 pt-3 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                  <button onClick={() => handleLike(m.id)} className="flex items-center gap-2 text-pink-500 hover:scale-125 transition-transform active:scale-90">
                    <Heart size={18} fill={m.likes > 0 ? "currentColor" : "none"} />
                    <span className="text-sm font-black">{m.likes}</span>
                  </button>
                  <Sun size={20} className="text-orange-400 animate-spin-slow" />
                </div>
              </div>
            ))}
          </div>

          <div className="absolute bottom-12 right-12 flex flex-col items-end gap-3 text-white/60 pointer-events-none">
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-lg"><Wind size={20} /> 살랑이는 바람이 마음을 어루만집니다</div>
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-lg"><Sun size={20} /> 햇살이 비행기를 비춥니다</div>
          </div>
        </div>
      )}

      {/* Styling with Airplane Folding Logic */}
      <style>{`
        .preserve-3d { transform-style: preserve-3d; perspective: 1200px; }

        .airplane-fold-container {
          width: 100%;
          height: 100%;
          animation: airplane-logic 2.5s ease-in-out forwards;
        }

        @keyframes airplane-logic {
          0% { 
            clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
            transform: rotateX(0deg) rotateY(0deg) scale(1);
          }
          /* Step 1: Fold top corners to middle (House shape) */
          30% { 
            clip-path: polygon(50% 0%, 50% 0%, 100% 40%, 100% 100%, 0% 100%, 0% 40%);
            transform: rotateX(15deg) rotateY(-5deg) scale(0.9);
          }
          /* Step 2: Fold sides again to make it sharp (Dart shape) */
          60% { 
            clip-path: polygon(50% 0%, 50% 0%, 100% 80%, 100% 100%, 50% 90%, 0% 100%, 0% 80%);
            transform: rotateX(45deg) rotateY(10deg) scale(0.7);
          }
          /* Step 3: Final Airplane shape & disappearing into 3D space */
          85% {
            clip-path: polygon(50% 0%, 50% 0%, 100% 100%, 50% 85%, 0% 100%);
            transform: rotateX(70deg) rotateY(180deg) scale(0.3);
            opacity: 1;
          }
          100% { 
            clip-path: polygon(50% 0%, 50% 0%, 100% 100%, 50% 85%, 0% 100%);
            transform: rotateX(90deg) rotateY(360deg) scale(0);
            opacity: 0;
          }
        }

        @keyframes takeoff {
          0% { transform: scale(0) translate(-300px, 300px) rotate(20deg); opacity: 0; }
          20% { transform: scale(0.8) translate(-150px, 150px) rotate(10deg); opacity: 1; }
          50% { transform: scale(1) translate(0, 0) rotate(0deg); opacity: 1; }
          80% { transform: scale(0.5) translate(400px, -400px) rotate(-15deg); opacity: 0.6; }
          100% { transform: scale(0) translate(1000px, -1000px) rotate(-30deg); opacity: 0; }
        }
        .animate-takeoff {
          animation: takeoff 4s cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(var(--tw-rotate)); }
          50% { transform: translateY(-30px) rotate(var(--tw-rotate)); }
        }
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }

        @keyframes wind-move {
          0% { transform: translateX(-50px); opacity: 0; }
          50% { opacity: 0.4; }
          100% { transform: translateX(100px); opacity: 0; }
        }
        .animate-wind-move {
          animation: wind-move 2.5s linear infinite;
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

const PaperPlaneIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13"></path>
    <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
  </svg>
);

export default App;