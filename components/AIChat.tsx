
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Mic, Volume2, BrainCircuit, MapPin, Globe, Loader2, StopCircle } from 'lucide-react';
import { getAIAssistantResponse, generateSpeech, transcribeAudio } from '../services/geminiService';
import { ChatMessage } from '../types';

const AIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Selam! Ben Giresun AI. Sesli sohbet, derin düşünme veya güncel bilgi arama özellikleri emrine amade ula!' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const aiResponse = await getAIAssistantResponse(userMsg, messages, { thinking: isThinking, useMaps, useSearch });
    setMessages(prev => [...prev, { role: 'model', text: aiResponse || 'Bir bağlantı hatası oluştu.' }]);
    setIsLoading(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/pcm' });
        const text = await transcribeAudio(audioBlob);
        if (text) setInput(text);
        setIsRecording(false);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (e) { console.error(e); }
  };

  const stopRecording = () => mediaRecorderRef.current?.stop();

  const handlePlayTTS = async (text: string) => {
    const buffer = await generateSpeech(text);
    if (buffer) {
      const ctx = new AudioContext();
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="fixed bottom-24 md:bottom-8 right-6 w-14 h-14 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-xl hover:bg-emerald-700 transition-all z-40 transform hover:scale-110 active:scale-95">
        <Sparkles size={28} />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 md:bottom-28 right-6 w-[90vw] md:w-96 h-[70vh] md:h-[600px] bg-white rounded-[2.5rem] shadow-2xl z-50 flex flex-col border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-emerald-600 p-5 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center space-x-2">
              <BrainCircuit className={isThinking ? "animate-pulse" : ""} size={24} />
              <span className="font-black tracking-tight">Giresun AI Pro</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-emerald-500 p-2 rounded-xl transition-colors"><X size={20}/></button>
          </div>

          <div className="flex items-center space-x-1 p-2 bg-slate-50 border-b border-slate-100 overflow-x-auto custom-scrollbar shrink-0">
            <button onClick={() => setIsThinking(!isThinking)} className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all whitespace-nowrap ${isThinking ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200'}`}>
              <BrainCircuit size={12} /> <span>Thinking Mode</span>
            </button>
            <button onClick={() => setUseMaps(!useMaps)} className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all whitespace-nowrap ${useMaps ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200'}`}>
              <MapPin size={12} /> <span>Maps Grounding</span>
            </button>
            <button onClick={() => setUseSearch(!useSearch)} className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all whitespace-nowrap ${useSearch ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200'}`}>
              <Globe size={12} /> <span>Search Grounding</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed relative group ${m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-md' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm'}`}>
                  {m.text}
                  {m.role === 'model' && (
                    <button onClick={() => handlePlayTTS(m.text)} className="absolute -bottom-2 -right-2 bg-white p-1.5 rounded-full shadow-md text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity border border-emerald-50 hover:scale-110 active:scale-90">
                      <Volume2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isLoading && <div className="flex justify-start"><div className="bg-white p-3 rounded-2xl text-slate-400 text-xs flex items-center space-x-2"><Loader2 size={12} className="animate-spin" /> <span>AI Derin Düşünüyor...</span></div></div>}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col space-y-3 bg-white shrink-0">
            <div className="flex items-center space-x-2">
              <button onClick={isRecording ? stopRecording : startRecording} className={`p-3 rounded-2xl transition-all ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-emerald-100 hover:text-emerald-600'}`}>
                {isRecording ? <StopCircle size={20}/> : <Mic size={20}/>}
              </button>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Sor bakalım, bi fındık at!" className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
              <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-emerald-600 text-white p-3 rounded-2xl hover:bg-emerald-700 disabled:opacity-50 shadow-lg shadow-emerald-100"><Send size={20}/></button>
            </div>
            {isRecording && <p className="text-[10px] text-center font-bold text-rose-500 uppercase tracking-widest animate-pulse">Dinliyorum ula...</p>}
          </div>
        </div>
      )}
    </>
  );
};

export default AIChat;
