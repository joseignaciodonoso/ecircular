
import React, { useState, useEffect, useMemo } from 'react';
import { Lot, UserSession, UserRole, LotStatus, Bid } from '../types';
import { getLotAdvice } from '../services/geminiService';

interface AuctionDetailProps {
  lot: Lot;
  session: UserSession;
  onBack: () => void;
  onBid: (lotId: string, amount: number) => void;
  onNavigate?: (view: any) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (lotId: string) => void;
}

const AuctionDetail: React.FC<AuctionDetailProps> = ({ lot, session, onBack, onBid, onNavigate, isWishlisted, onToggleWishlist }) => {
  const [selectedImage, setSelectedImage] = useState(lot.imageUrls[0] || '');
  const [bidAmount, setBidAmount] = useState<number>(lot.currentPrice + 50000);
  const [advice, setAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(true);
  const [startTimeLeft, setStartTimeLeft] = useState('');

  const isPending = lot.status === LotStatus.PENDING;

  useEffect(() => {
    const fetchAdvice = async () => {
      const res = await getLotAdvice(lot.title, lot.description, lot.technicalReport);
      setAdvice(res || "");
      setLoadingAdvice(false);
    };
    fetchAdvice();
    setSelectedImage(lot.imageUrls[0] || '');
  }, [lot]);

  useEffect(() => {
    if (isPending) {
      const timer = setInterval(() => {
        const now = new Date();
        const diff = lot.startTime.getTime() - now.getTime();
        if (diff <= 0) {
          setStartTimeLeft('Iniciando...');
          clearInterval(timer);
        } else {
          const d = Math.floor(diff / (1000 * 60 * 60 * 24));
          const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const s = Math.floor((diff % (1000 * 60)) / 1000);
          setStartTimeLeft(`${d}d ${h}h ${m}m ${s}s`);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lot.startTime, isPending]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      <button onClick={onBack} className="flex items-center text-blue-600 hover:text-blue-800 font-bold mb-8 group">
        <i className="fas fa-chevron-left mr-2 transition-transform group-hover:-translate-x-1"></i> 
        Regresar al Listado
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
            <div className="relative h-[500px] bg-gray-100">
              <img 
                src={selectedImage} 
                alt={lot.title} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <div className="absolute bottom-8 left-8 text-white">
                <span className="text-[10px] font-black px-4 py-1.5 bg-blue-600 rounded-full uppercase tracking-widest mb-3 inline-block shadow-lg">Lote ID: {lot.id}</span>
                <h2 className="text-4xl font-black tracking-tight">{lot.title}</h2>
              </div>
            </div>
            
            {/* Galería de miniaturas */}
            {lot.imageUrls.length > 1 && (
               <div className="p-4 bg-white border-t border-gray-50 flex space-x-4 overflow-x-auto">
                  {lot.imageUrls.map((url, i) => (
                    <button 
                      key={i} 
                      onClick={() => setSelectedImage(url)}
                      className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-4 transition ${selectedImage === url ? 'border-[#003399]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                      <img src={url} className="w-full h-full object-cover" />
                    </button>
                  ))}
               </div>
            )}
          </div>

          <div className="bg-white rounded-[2rem] p-10 shadow-sm border border-gray-100">
             <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center">
                <i className="fas fa-info-circle mr-3 text-blue-500"></i>
                Descripción del Bien
             </h3>
             <p className="text-gray-600 leading-relaxed mb-10 text-lg">{lot.description}</p>
             
             <div className="grid grid-cols-2 gap-8 pt-10 border-t border-gray-50">
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Atributos Clave</h4>
                   <div className="flex flex-wrap gap-2">
                      <span className="bg-blue-50 text-[#003399] px-4 py-2 rounded-xl text-xs font-black uppercase"><i className="fas fa-map-marker-alt mr-2"></i> {lot.region}</span>
                      <span className="bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-xs font-black uppercase"><i className="fas fa-file-invoice mr-2"></i> {lot.origin}</span>
                   </div>
                </div>
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Documentación</h4>
                   <button className="flex items-center space-x-4 bg-gray-50 p-4 rounded-2xl hover:bg-gray-100 transition border border-gray-100 w-full group">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-red-500 shadow-sm group-hover:scale-110 transition">
                         <i className="fas fa-file-pdf text-2xl"></i>
                      </div>
                      <div className="text-left">
                         <p className="text-xs font-black text-gray-900">INFORME TÉCNICO.PDF</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase">Descargar (1.5 MB)</p>
                      </div>
                   </button>
                </div>
             </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`rounded-[3rem] p-10 shadow-2xl border sticky top-24 ${isPending ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-gray-100'}`}>
            <div className="text-center mb-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{isPending ? 'Monto Inicial' : 'Oferta Ganadora'}</p>
              <h3 className={`text-6xl font-black tracking-tighter mb-4 ${isPending ? 'text-indigo-900' : 'text-[#003399]'}`}>
                ${lot.currentPrice.toLocaleString('es-CL')}
              </h3>
              <div className="flex items-center justify-center space-x-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                 <i className={`fas ${isPending ? 'fa-clock' : 'fa-bolt'} ${isPending ? 'text-indigo-500' : 'text-red-500'} animate-pulse`}></i>
                 <span className="text-sm font-black tabular-nums">{isPending ? startTimeLeft : '02:14:44'}</span>
              </div>
            </div>

            {session.role === UserRole.PARTICIPANT && !isPending && (
              <div className="space-y-6">
                <input type="number" value={bidAmount} onChange={e => setBidAmount(parseInt(e.target.value))} className="w-full bg-slate-50 border border-slate-100 p-6 rounded-2xl text-2xl font-black text-center outline-none focus:ring-2 focus:ring-[#003399]/10 transition" />
                <button onClick={() => onBid(lot.id, bidAmount)} className="w-full py-6 rounded-[2rem] bg-[#003399] text-white font-black text-lg uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:bg-blue-800 transition transform active:scale-95">Pujar Ahora</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;
