
import React, { useState, useMemo } from 'react';
import { Lot, LotStatus } from '../types';

interface CalendarViewProps {
  lots: Lot[];
  onSelectLot: (id: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ lots, onSelectLot }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const daysOfWeek = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  }, [currentDate]);

  // Eventos de un día específico
  const dayEvents = useMemo(() => {
    if (!selectedDate) return { starts: [], ends: [] };
    const starts = lots.filter(lot => 
      lot.startTime.getDate() === selectedDate.getDate() &&
      lot.startTime.getMonth() === selectedDate.getMonth() &&
      lot.startTime.getFullYear() === selectedDate.getFullYear()
    );
    const ends = lots.filter(lot => 
      lot.endTime.getDate() === selectedDate.getDate() &&
      lot.endTime.getMonth() === selectedDate.getMonth() &&
      lot.endTime.getFullYear() === selectedDate.getFullYear()
    );
    return { starts, ends };
  }, [lots, selectedDate]);

  const upcomingLots = useMemo(() => {
    const now = new Date();
    return [...lots]
      .filter(lot => lot.endTime > now && (lot.status === LotStatus.ACTIVE || lot.status === LotStatus.PENDING))
      .sort((a, b) => a.endTime.getTime() - b.endTime.getTime())
      .slice(0, 4);
  }, [lots]);

  const getEventsForDate = (date: Date) => {
    const starts = lots.some(lot => 
      lot.startTime.getDate() === date.getDate() &&
      lot.startTime.getMonth() === date.getMonth() &&
      lot.startTime.getFullYear() === date.getFullYear()
    );
    const ends = lots.some(lot => 
      lot.endTime.getDate() === date.getDate() &&
      lot.endTime.getMonth() === date.getMonth() &&
      lot.endTime.getFullYear() === date.getFullYear()
    );
    return { starts, ends };
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date) => {
    return selectedDate && 
           date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 animate-fadeIn">
      <header className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-6xl font-black text-gray-900 tracking-tighter">Planificación Fiscal</h2>
          <p className="text-gray-500 mt-2 font-medium">Anticípate a las subastas programadas y cierres críticos de la DICREP.</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
           <div className="flex items-center px-4 py-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-white rounded-xl shadow-sm border border-indigo-100 mr-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></div> Apertura
           </div>
           <div className="flex items-center px-4 py-2 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-white rounded-xl shadow-sm border border-emerald-100">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div> Cierre
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <div className="bg-white rounded-[3.5rem] shadow-sm border border-gray-100 p-12">
            <div className="flex justify-between items-center mb-12">
              <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">
                {months[currentDate.getMonth()]} <span className="text-[#003399]">{currentDate.getFullYear()}</span>
              </h3>
              <div className="flex space-x-3">
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-[#003399] transition border border-gray-100 flex items-center justify-center">
                  <i className="fas fa-chevron-left"></i>
                </button>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-[#003399] transition border border-gray-100 flex items-center justify-center">
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-6">
              {daysOfWeek.map(day => (
                <div key={day} className="text-center text-[10px] font-black text-gray-300 uppercase tracking-widest pb-6">{day}</div>
              ))}
              {calendarData.map((date, idx) => {
                if (!date) return <div key={idx} className="w-full h-full opacity-5"></div>;
                const events = getEventsForDate(date);
                return (
                  <div key={idx} className="aspect-square">
                    <button
                      onClick={() => setSelectedDate(date)}
                      className={`w-full h-full rounded-[2rem] flex flex-col items-center justify-center transition-all duration-300 relative group ${
                        isSelected(date) ? 'bg-[#003399] text-white shadow-2xl scale-105 z-10' :
                        isToday(date) ? 'bg-red-50 text-red-600 border border-red-100' :
                        'bg-white border border-gray-100 hover:border-[#003399]/30 hover:bg-blue-50/20'
                      }`}
                    >
                      <span className="text-xl font-black">{date.getDate()}</span>
                      <div className="absolute bottom-4 flex space-x-1.5">
                        {events.starts && <div className={`w-2 h-2 rounded-full ${isSelected(date) ? 'bg-indigo-300' : 'bg-indigo-500 shadow-sm shadow-indigo-200'}`}></div>}
                        {events.ends && <div className={`w-2 h-2 rounded-full ${isSelected(date) ? 'bg-emerald-300' : 'bg-emerald-500 shadow-sm shadow-emerald-200'}`}></div>}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-gray-50 rounded-[3.5rem] p-10 border border-gray-100 flex flex-col shadow-inner min-h-[500px]">
            <div className="mb-10 pb-8 border-b border-gray-200">
              <p className="text-[10px] font-black text-[#003399] uppercase tracking-[0.2em] mb-3">Agenda de Activos</p>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight leading-none">
                {selectedDate ? selectedDate.toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }) : 'Resumen Futuro'}
              </h3>
            </div>

            <div className="flex-grow space-y-8 overflow-y-auto pr-2 custom-scrollbar">
              {/* Bloque de Aperturas */}
              {dayEvents.starts.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4 flex items-center">
                    <i className="fas fa-door-open mr-2"></i> Aperturas Programadas
                  </h5>
                  <div className="space-y-4">
                    {dayEvents.starts.map(lot => (
                      <div key={lot.id} onClick={() => onSelectLot(lot.id)} className="bg-white border border-indigo-100 p-6 rounded-[2rem] hover:shadow-xl hover:shadow-indigo-900/5 transition cursor-pointer group">
                        <h4 className="font-black text-gray-900 text-sm mb-3 line-clamp-1 group-hover:text-indigo-600 transition">{lot.title}</h4>
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span>BASE: ${lot.basePrice.toLocaleString()}</span>
                          <span className="text-indigo-500 uppercase tracking-tighter">09:00 AM</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bloque de Cierres */}
              {dayEvents.ends.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4 flex items-center">
                    <i className="fas fa-flag-checkered mr-2"></i> Cierres de Subasta
                  </h5>
                  <div className="space-y-4">
                    {dayEvents.ends.map(lot => (
                      <div key={lot.id} onClick={() => onSelectLot(lot.id)} className="bg-white border border-emerald-100 p-6 rounded-[2rem] hover:shadow-xl hover:shadow-emerald-900/5 transition cursor-pointer group">
                        <h4 className="font-black text-gray-900 text-sm mb-3 line-clamp-1 group-hover:text-emerald-600 transition">{lot.title}</h4>
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span>ACTUAL: ${lot.currentPrice.toLocaleString()}</span>
                          <span className="text-red-500 uppercase tracking-tighter">CIERRE 18:00</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Si no hay eventos específicos del día, mostrar recomendados */}
              {dayEvents.starts.length === 0 && dayEvents.ends.length === 0 && (
                <div className="space-y-6">
                  <div className="text-center py-6 text-gray-300">
                    <i className="fas fa-calendar-day text-3xl mb-4"></i>
                    <p className="text-[10px] font-black uppercase tracking-widest">Sin hitos para este día</p>
                  </div>
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Próximas Subastas Críticas</h5>
                  <div className="space-y-4">
                    {upcomingLots.map(lot => (
                      <div key={lot.id} onClick={() => onSelectLot(lot.id)} className="bg-white/50 border border-gray-100 p-6 rounded-[2rem] hover:bg-white transition cursor-pointer group">
                         <div className="flex justify-between items-start mb-2">
                           <span className="text-[8px] font-black text-gray-400 uppercase">ID: {lot.id}</span>
                           <span className={`text-[8px] font-black uppercase ${lot.status === LotStatus.PENDING ? 'text-indigo-500' : 'text-emerald-500'}`}>
                             {lot.status === LotStatus.PENDING ? 'Inicio' : 'Cierre'}
                           </span>
                         </div>
                         <h4 className="font-black text-gray-900 text-xs mb-3 line-clamp-1">{lot.title}</h4>
                         <p className="text-[10px] font-bold text-blue-600">
                           {lot.status === LotStatus.PENDING ? lot.startTime.toLocaleDateString() : lot.endTime.toLocaleDateString()}
                         </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={() => setSelectedDate(null)} className={`mt-8 text-[10px] font-black uppercase tracking-widest text-[#003399] hover:underline ${!selectedDate ? 'hidden' : ''}`}>
               Ver resumen de planificación general
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
