
import React, { useState, useEffect, useMemo } from 'react';
import { Lot, LotStatus, UserRole } from '../types';

interface LotCardProps {
  lot: Lot;
  onClick: () => void;
  role: UserRole;
  isWishlisted?: boolean;
  onToggleWishlist?: (e: React.MouseEvent) => void;
}

const LotCard: React.FC<LotCardProps> = ({ lot, onClick, role, isWishlisted = false, onToggleWishlist }) => {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0, total: 0 });
  const [imgSrc, setImgSrc] = useState(lot.imageUrls[0] || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=1000');
  const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=1000';

  const isPending = lot.status === LotStatus.PENDING;

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const targetDate = isPending ? lot.startTime : lot.endTime;
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0, total: 0 });
        return false;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft({ d, h, m, s, total: diff });
      return true;
    };

    updateTimer();
    const timer = setInterval(() => {
      const active = updateTimer();
      if (!active) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [lot.endTime, lot.startTime, isPending]);

  const timeString = useMemo(() => {
    if (timeLeft.total <= 0) return isPending ? 'Iniciando...' : 'Finalizado';
    if (timeLeft.d > 0) return `${timeLeft.d}d ${timeLeft.h}h ${timeLeft.m}m`;
    return `${timeLeft.h}h ${timeLeft.m}m ${timeLeft.s}s`;
  }, [timeLeft, isPending]);

  const isEndingSoon = !isPending && timeLeft.total > 0 && timeLeft.total < 3600000;

  const handleImageError = () => {
    if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
  };

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleWishlist) onToggleWishlist(e);
  };

  return (
    <div 
      className={`group rounded-[2.5rem] shadow-sm overflow-hidden hover:shadow-2xl transition-all duration-500 border flex flex-col h-full cursor-pointer transform hover:-translate-y-2 ${
        isPending ? 'bg-indigo-50/30 border-indigo-100/50' : 'bg-white border-gray-100'
      }`}
      onClick={onClick}
    >
      <div className="relative h-56 overflow-hidden bg-gray-100">
        <img 
          src={imgSrc} 
          alt={lot.title} 
          onError={handleImageError}
          className={`w-full h-full object-cover transition duration-700 group-hover:scale-110 ${isPending ? 'opacity-90 saturate-[0.8]' : ''}`} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <span className={`px-4 py-1.5 text-[9px] font-black uppercase rounded-full shadow-lg backdrop-blur-md flex items-center ${
              isPending ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full mr-2 ${isPending ? 'bg-indigo-300' : 'bg-white animate-pulse'}`}></span>
              {isPending ? 'Programado' : 'En Vivo'}
            </span>
            <span className="px-3 py-1 text-[9px] font-black uppercase bg-white/90 backdrop-blur-sm text-gray-700 rounded-full shadow-lg">
              {lot.category}
            </span>
          </div>
          <span className="px-3 py-1 text-[8px] font-black uppercase bg-blue-900/80 backdrop-blur-sm text-white rounded-full shadow-lg self-start">
            <i className="fas fa-map-marker-alt mr-1"></i> {lot.region}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
           <h3 className={`font-black text-lg line-clamp-2 leading-tight h-14 transition ${
             isPending ? 'text-indigo-950 group-hover:text-indigo-600' : 'text-gray-900 group-hover:text-blue-600'
           }`}>
              {lot.title}
           </h3>
           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">{lot.ownerAgency}</p>
        </div>
        
        <div className="space-y-4 mt-auto">
          <div className="flex justify-between items-end">
            <div>
               <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">
                 {isPending ? 'Precio Base' : 'Oferta Actual'}
               </p>
               <p className={`font-black text-2xl tracking-tight tabular-nums ${isPending ? 'text-indigo-600' : 'text-gray-900'}`}>
                 ${lot.currentPrice.toLocaleString('es-CL')}
               </p>
            </div>
            <div className="text-right">
               <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">
                 {isPending ? 'Inicia en' : 'Cierra en'}
               </p>
               <p className={`text-xs font-black tabular-nums transition-colors duration-300 ${
                 isPending ? 'text-indigo-500' : (isEndingSoon ? 'text-red-600 animate-pulse' : 'text-red-500')
               }`}>
                 {timeString}
               </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-50 flex gap-2">
        <button className={`flex-grow border text-[10px] font-black uppercase tracking-widest py-3 rounded-xl transition duration-300 ${
          isPending 
          ? 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white' 
          : 'bg-white border-gray-200 hover:border-blue-600 hover:text-blue-600 text-gray-700'
        }`}>
          Ver Detalles
        </button>
        {role === UserRole.PARTICIPANT && (
          <button 
            onClick={handleHeartClick}
            className={`w-12 rounded-xl transition duration-300 border flex items-center justify-center ${
              isWishlisted 
              ? 'bg-red-50 border-red-200 text-red-500' 
              : 'bg-white border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-500'
            }`}
          >
            <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart`}></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default LotCard;
