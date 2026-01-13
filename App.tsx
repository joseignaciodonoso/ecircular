
import React, { useState, useMemo } from 'react';
import { UserRole, Lot, UserSession, LotStatus, Notification } from './types';
import { MOCK_LOTS } from './mockData';
import Navbar from './components/Navbar';
import LotCard from './components/LotCard';
import AuctionDetail from './components/AuctionDetail';
import AdminDashboard from './components/AdminDashboard';
import ParticipantDashboard from './components/ParticipantDashboard';
import RegistrationScreen from './components/RegistrationScreen';
import CalendarView from './components/CalendarView';

type View = 'home' | 'detail' | 'admin' | 'dashboard' | 'register' | 'showcase' | 'calendar';

const App: React.FC = () => {
  const [session, setSession] = useState<UserSession>({
    rut: '12.345.678-9',
    name: 'John Doe',
    role: UserRole.PUBLIC,
    isLoggedIn: true,
    guaranteePaid: false,
    guaranteeStatus: 'NONE',
    notifications: [
      { id: '1', title: 'Bienvenido', message: 'Gracias por utilizar el nuevo portal de remates fiscales de la DICREP.', date: new Date(), read: false, type: 'info' }
    ],
    wishlist: []
  });

  const [lots, setLots] = useState<Lot[]>(MOCK_LOTS);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [view, setView] = useState<View>('home');
  const [activeCategory, setActiveCategory] = useState<string>('Todas');
  const [activeRegion, setActiveRegion] = useState<string>('Todas');

  const categories = ['Todas', 'Tecnología', 'Oficina', 'Mobiliario'];
  const regions = ['Todas', 'Región Metropolitana', 'Región de Valparaíso', 'Región del Biobío'];

  const filteredLots = useMemo(() => {
    return lots.filter(l => {
      const categoryMatch = activeCategory === 'Todas' || l.category === activeCategory;
      const regionMatch = activeRegion === 'Todas' || l.region === activeRegion;
      return categoryMatch && regionMatch;
    });
  }, [lots, activeCategory, activeRegion]);

  const featuredLots = useMemo(() => lots.filter(l => l.isFeatured), [lots]);

  const selectedLot = lots.find(l => l.id === selectedLotId);

  const handleSetRole = (role: UserRole) => {
    setSession(prev => ({ ...prev, role }));
    if (role === UserRole.ADMIN || role === UserRole.AUDITOR) setView('admin');
    else if (role === UserRole.PARTICIPANT) setView('dashboard');
    else setView('home');
  };

  const toggleWishlist = (lotId: string) => {
    setSession(prev => {
      const exists = prev.wishlist.includes(lotId);
      const newList = exists 
        ? prev.wishlist.filter(id => id !== lotId)
        : [...prev.wishlist, lotId];
      
      return { ...prev, wishlist: newList };
    });
  };

  const handlePlaceBid = (lotId: string, amount: number) => {
    setLots(prevLots => prevLots.map(lot => {
      if (lot.id === lotId) {
        const parts = session.name.split(' ');
        const alias = parts[0] + (parts[1] ? ' ' + parts[1][0] + '.' : '');
        const newBid = {
          id: `b-${Date.now()}`,
          lotId,
          bidderAlias: alias,
          bidderFullName: session.name,
          bidderRut: session.rut,
          amount,
          timestamp: new Date()
        };
        return { ...lot, currentPrice: amount, bids: [newBid, ...lot.bids] };
      }
      return lot;
    }));
    
    const newNotif: Notification = {
      id: Date.now().toString(),
      title: 'Puja Realizada',
      message: `Has realizado una puja de $${amount.toLocaleString()} en el lote ${lotId}.`,
      date: new Date(),
      read: false,
      type: 'success'
    };
    setSession(prev => ({ ...prev, notifications: [newNotif, ...prev.notifications] }));
  };

  const handleAddLot = (newLot: Lot) => {
    setLots(prev => [newLot, ...prev]);
    const newNotif: Notification = {
      id: Date.now().toString(),
      title: 'Sistema Actualizado',
      message: `Nuevo lote ${newLot.id} ingresado exitosamente al catálogo.`,
      date: new Date(),
      read: false,
      type: 'info'
    };
    setSession(prev => ({ ...prev, notifications: [newNotif, ...prev.notifications] }));
  };

  const handleDeleteLot = (lotId: string) => {
    if (window.confirm('¿Está seguro de eliminar este activo? Esta acción no se puede deshacer.')) {
      setLots(prev => prev.filter(l => l.id !== lotId));
    }
  };

  const handleRegister = (guaranteeAmount: number, bank: string, voucherId: string) => {
    setSession(prev => ({ 
      ...prev, 
      role: UserRole.PARTICIPANT, 
      guaranteeStatus: 'PENDING',
      guaranteePaid: true,
      notifications: [{
        id: Date.now().toString(),
        title: 'Garantía en Validación',
        message: `Se ha recibido tu declaración de garantía por $${guaranteeAmount.toLocaleString()} (${bank}). Será validada a la brevedad.`,
        date: new Date(),
        read: false,
        type: 'warning'
      }, ...prev.notifications]
    }));
    setView('dashboard');
  };

  const navigateToLot = (id: string) => {
    setSelectedLotId(id);
    setView('detail');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-inter selection:bg-blue-100 selection:text-blue-900">
      <Navbar 
        session={session} 
        setRole={handleSetRole} 
        onNavigate={(v: View) => { setView(v); setSelectedLotId(null); }} 
      />

      <main className="flex-grow">
        {(view === 'admin') && (
          <AdminDashboard 
            lots={lots} 
            session={session} 
            onAddLot={handleAddLot}
            onDeleteLot={handleDeleteLot}
          />
        )}
        
        {view === 'dashboard' && (
          <ParticipantDashboard 
            session={session} 
            lots={lots} 
            onNavigate={(v: View) => setView(v)} 
            onSelectLot={navigateToLot}
            onToggleWishlist={toggleWishlist}
          />
        )}
        
        {view === 'register' && <RegistrationScreen onRegister={handleRegister} onCancel={() => setView('home')} />}
        
        {view === 'calendar' && (
          <CalendarView lots={lots} onSelectLot={navigateToLot} />
        )}

        {view === 'detail' && selectedLot && (
          <AuctionDetail 
            lot={selectedLot} 
            session={session} 
            onBack={() => setView(session.role === UserRole.PARTICIPANT ? 'dashboard' : 'showcase')} 
            onBid={handlePlaceBid}
            onNavigate={(v: View) => setView(v)}
            onToggleWishlist={toggleWishlist}
            isWishlisted={session.wishlist.includes(selectedLot.id)}
          />
        )}
        
        {view === 'home' && (
          <div className="animate-fadeIn">
            {/* Hero Section */}
            <section className="relative pt-24 pb-32 overflow-hidden bg-gray-50/50">
               <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-600/5 -skew-x-12 transform translate-x-20"></div>
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                     <div>
                        <div className="inline-flex items-center space-x-2 bg-blue-50 text-[#003399] text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest mb-6 border border-blue-100 shadow-sm">
                           <i className="fas fa-university"></i>
                           <span>Portal Oficial de Remates Fiscales</span>
                        </div>
                        <h1 className="text-7xl font-black text-gray-900 leading-[1] mb-6">
                           Activos Fiscales <br/>
                           <span className="text-[#003399]">Economía Circular</span>
                        </h1>
                        <p className="text-lg text-gray-500 mb-10 max-w-lg leading-relaxed">
                           Participa en la subasta de tecnología y mobiliario fiscal bajo el modelo de economía circular. Transparencia total y procesos digitalizados por la DICREP.
                        </p>
                        <div className="flex flex-wrap gap-4">
                           <button 
                             onClick={() => setView('showcase')}
                             className="bg-[#003399] text-white px-10 py-5 rounded-2xl font-black shadow-2xl shadow-blue-900/20 hover:bg-blue-800 transition transform hover:-translate-y-1 flex items-center"
                           >
                             Explorar Catálogo <i className="fas fa-arrow-right ml-3"></i>
                           </button>
                           <button 
                             onClick={() => setView('calendar')}
                             className="bg-white border-2 border-gray-100 text-gray-700 px-10 py-5 rounded-2xl font-black hover:bg-gray-50 transition shadow-sm"
                           >
                             Ver Calendario
                           </button>
                        </div>
                     </div>
                     <div className="relative">
                        <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-gray-50 relative z-10">
                           <div className="grid grid-cols-2 gap-8">
                              <div className="text-center p-8 bg-blue-50/50 rounded-3xl border border-blue-100/50">
                                 <h4 className="text-5xl font-black text-[#003399] mb-1">24</h4>
                                 <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Lotes Disponibles</p>
                              </div>
                              <div className="text-center p-8 bg-emerald-50/50 rounded-3xl border border-emerald-100/50">
                                 <h4 className="text-5xl font-black text-emerald-600 mb-1">100%</h4>
                                 <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Digitalizado</p>
                              </div>
                           </div>
                           <div className="mt-8 p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 flex items-center space-x-6">
                              <div className="w-16 h-16 bg-[#ef3340] rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
                                 <i className="fas fa-laptop"></i>
                              </div>
                              <div>
                                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Próximo Cierre</p>
                                 <p className="font-black text-gray-900 text-lg">Lote 10 Notebooks HP</p>
                              </div>
                           </div>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Featured Auctions */}
            <section className="py-32 bg-white">
               <div className="max-w-7xl mx-auto px-4">
                  <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                     <div>
                        <h2 className="text-5xl font-black text-gray-900 tracking-tighter">Oportunidades Destacadas</h2>
                        <p className="text-gray-500 text-sm mt-3 max-w-lg">Tecnología y mobiliario con prioridad de enajenación bajo normativas de economía circular.</p>
                     </div>
                     <button onClick={() => setView('showcase')} className="bg-white border border-gray-200 px-8 py-4 rounded-2xl text-[10px] font-black text-[#003399] hover:border-[#003399] transition shadow-sm uppercase tracking-widest">Ver Catálogo Completo</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
                     {featuredLots.map(lot => (
                       <LotCard 
                          key={lot.id} 
                          lot={lot} 
                          role={session.role} 
                          onClick={() => navigateToLot(lot.id)}
                          isWishlisted={session.wishlist.includes(lot.id)}
                          onToggleWishlist={() => toggleWishlist(lot.id)}
                       />
                     ))}
                  </div>
               </div>
            </section>
          </div>
        )}

        {view === 'showcase' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 animate-fadeIn">
            <header className="mb-20">
               <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-10">
                  <button onClick={() => setView('home')} className="hover:text-[#003399] transition">Inicio</button>
                  <i className="fas fa-chevron-right text-[8px]"></i>
                  <span className="text-gray-900">Catálogo de Bienes</span>
               </div>
               <div className="flex flex-col md:flex-row md:items-end justify-between gap-12">
                  <div>
                     <button onClick={() => setView('home')} className="group flex items-center text-xs font-black text-[#003399] mb-6 hover:text-blue-800 transition uppercase tracking-widest">
                        <i className="fas fa-arrow-left mr-2 transition-transform group-hover:-translate-x-1"></i> Volver
                     </button>
                     <h2 className="text-6xl font-black text-gray-900 tracking-tighter">Catálogo de Bienes</h2>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative">
                       <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                       <input type="text" placeholder="Buscar activos..." className="bg-gray-50 border border-gray-200 pl-14 pr-8 py-5 rounded-[2rem] text-sm w-full md:w-[350px] outline-none focus:ring-2 focus:ring-[#003399] transition shadow-sm" />
                    </div>
                    <select 
                      value={activeRegion}
                      onChange={(e) => setActiveRegion(e.target.value)}
                      className="bg-gray-50 border border-gray-200 px-6 py-4 rounded-[2rem] text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-[#003399] transition shadow-sm text-gray-600"
                    >
                      {regions.map(r => <option key={r} value={r}>{r === 'Todas' ? 'Todas las Regiones' : r}</option>)}
                    </select>
                  </div>
               </div>
               <div className="flex flex-wrap gap-4 mt-12">
                  {categories.map(cat => (
                     <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition duration-300 ${activeCategory === cat ? 'bg-[#003399] text-white shadow-xl shadow-blue-900/20 scale-105' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200/50'}`}>
                        {cat}
                     </button>
                  ))}
               </div>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
              {filteredLots.map(lot => (
                <LotCard key={lot.id} lot={lot} role={session.role} onClick={() => navigateToLot(lot.id)} isWishlisted={session.wishlist.includes(lot.id)} onToggleWishlist={() => toggleWishlist(lot.id)} />
              ))}
            </div>
            {filteredLots.length === 0 && (
              <div className="py-40 text-center">
                 <i className="fas fa-search text-5xl text-gray-100 mb-6"></i>
                 <p className="text-xl font-black text-gray-300 uppercase tracking-[0.2em]">No hay activos que coincidan</p>
                 <button onClick={() => {setActiveCategory('Todas'); setActiveRegion('Todas');}} className="mt-4 text-blue-600 font-bold hover:underline">Limpiar filtros</button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-20 mb-24">
          <div className="md:col-span-1 space-y-10">
            <div className="flex flex-col items-start select-none">
              <div className="flex w-full h-1.5 mb-1">
                <div className="w-1/2 bg-[#003399]"></div>
                <div className="w-1/2 bg-[#ef3340]"></div>
              </div>
              <div className="flex flex-col -mt-1">
                <span className="text-2xl font-black leading-none tracking-tight text-gray-800">
                  DICREP
                </span>
                <span className="text-[8px] font-medium leading-tight uppercase tracking-tighter text-gray-500">
                  Crédito Prendario y Remates
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
              Dirección General del Crédito Prendario. Demo de Plataforma de Economía Circular.
            </p>
          </div>
          <div>
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-10">Servicios</h4>
            <ul className="text-xs space-y-5 text-gray-600 font-bold">
              <li><a href="#" className="hover:text-[#003399] transition">Remates Judiciales</a></li>
              <li><a href="#" className="hover:text-[#003399] transition">Crédito Prendario</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-10">Legal</h4>
            <ul className="text-xs space-y-5 text-gray-600 font-bold">
              <li><a href="#" className="hover:text-[#003399] transition">Políticas de Privacidad</a></li>
              <li><a href="#" className="hover:text-[#003399] transition">Términos de Uso</a></li>
            </ul>
          </div>
          <div className="flex flex-col items-start md:items-end">
             <img src="https://www.gob.cl/static/templates/images/logo-gob.png" alt="Gobierno de Chile" className="h-24 mb-10 grayscale opacity-40" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 border-t border-gray-50 pt-10 text-center text-[10px] font-black text-gray-300 uppercase tracking-[0.25em]">
           <span>&copy; 2024 DICREP CHILE - SISTEMA MOCKUP DEMO</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
