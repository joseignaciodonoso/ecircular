
import React, { useState } from 'react';
import { UserSession, Lot, LotStatus, UserRole } from '../types';
import LotCard from './LotCard';

interface ParticipantDashboardProps {
  session: UserSession;
  lots: Lot[];
  onNavigate: (view: any) => void;
  onSelectLot: (id: string) => void;
  onToggleWishlist: (lotId: string) => void;
}

type TabType = 'overview' | 'bids' | 'guarantees' | 'wishlist' | 'history';

const ParticipantDashboard: React.FC<ParticipantDashboardProps> = ({ session, lots, onNavigate, onSelectLot, onToggleWishlist }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const userAlias = session.name.split(' ')[0] + ' ' + (session.name.split(' ')[1] ? session.name.split(' ')[1][0] + '.' : '');
  
  const activePujas = lots.filter(l => 
    l.status === LotStatus.ACTIVE && 
    l.bids.some(b => b.bidderAlias === userAlias)
  );

  const adjudicatedLots = lots.filter(l => 
    l.status === LotStatus.SOLD && 
    l.bids.length > 0 && 
    l.bids[0].bidderAlias === userAlias
  );

  const wishlistLots = lots.filter(l => session.wishlist.includes(l.id));

  const tabs = [
    { id: 'overview', label: 'Resumen', icon: 'fa-chart-pie', count: null },
    { id: 'bids', label: 'Mis Pujas', icon: 'fa-gavel', count: activePujas.length },
    { id: 'guarantees', label: 'Mis Garantías', icon: 'fa-shield-halved', count: session.guaranteeStatus === 'PENDING' ? 1 : null },
    { id: 'wishlist', label: 'Favoritos', icon: 'fa-heart', count: wishlistLots.length },
    { id: 'history', label: 'Adjudicaciones', icon: 'fa-trophy', count: adjudicatedLots.length },
  ];
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Header con Estado General */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Mi Panel de Control</h2>
          <p className="text-gray-500 text-sm">Bienvenido, {session.name}</p>
        </div>
        
        {/* Badge Dinámico de Garantía */}
        <div className="flex items-center space-x-3 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
          {session.guaranteeStatus === 'APPROVED' ? (
            <div className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center bg-emerald-50 text-emerald-700 border border-emerald-100">
              <i className="fas fa-check-circle mr-2 text-emerald-500"></i>
              Garantía Habilitada
            </div>
          ) : session.guaranteeStatus === 'PENDING' ? (
            <div className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center bg-amber-50 text-amber-700 border border-amber-100 animate-pulse">
              <i className="fas fa-clock mr-2 text-amber-500"></i>
              Validación en curso
            </div>
          ) : session.guaranteeStatus === 'REJECTED' ? (
            <div className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center bg-red-50 text-red-700 border border-red-100">
              <i className="fas fa-times-circle mr-2 text-red-500"></i>
              Garantía Rechazada
            </div>
          ) : (
            <button 
              onClick={() => onNavigate('register')}
              className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center bg-blue-600 text-white hover:bg-blue-700 transition shadow-lg shadow-blue-900/10"
            >
              <i className="fas fa-plus-circle mr-2"></i>
              Habilitar Garantía
            </button>
          )}
        </div>
      </div>

      {/* Navegación por Pestañas */}
      <div className="flex flex-wrap gap-2 mb-10 border-b border-gray-100 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center space-x-3 px-6 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${
              activeTab === tab.id 
              ? 'text-[#003399] border-b-2 border-[#003399]' 
              : 'text-gray-400 hover:text-gray-600 border-b-2 border-transparent'
            }`}
          >
            <i className={`fas ${tab.icon} ${activeTab === tab.id ? 'text-[#003399]' : 'text-gray-300'}`}></i>
            <span>{tab.label}</span>
            {tab.count !== null && tab.count > 0 && (
              <span className={`ml-2 px-2 py-0.5 rounded-full text-[9px] ${
                activeTab === tab.id ? 'bg-[#003399] text-white' : 'bg-gray-100 text-gray-500'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="animate-fadeIn">
        {/* VISTA: RESUMEN */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Pujas en Curso</p>
                  <div className="flex items-end space-x-2">
                    <h3 className="text-5xl font-black text-[#003399]">{activePujas.length}</h3>
                    <p className="text-xs text-gray-400 font-bold mb-2">Subastas activas</p>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Bienes Ganados</p>
                  <div className="flex items-end space-x-2">
                    <h3 className="text-5xl font-black text-emerald-600">{adjudicatedLots.length}</h3>
                    <p className="text-xs text-gray-400 font-bold mb-2">Por retirar</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-blue-900/20">
                <div className="relative z-10">
                  <h4 className="text-xl font-black mb-2">¿Buscas algo específico?</h4>
                  <p className="text-blue-100 text-sm mb-6 max-w-md opacity-80 font-medium">Configura alertas para recibir notificaciones cuando se publiquen nuevos lotes de tecnología u oficina.</p>
                  <button onClick={() => onNavigate('showcase')} className="bg-white text-[#003399] px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-50 transition">Explorar Vitrina</button>
                </div>
                <i className="fas fa-search absolute -right-10 -bottom-10 text-[12rem] text-white/5"></i>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Estado de Cuenta</h4>
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400 font-medium">Garantía Habilitada</span>
                    <span className="text-sm font-black text-gray-900">
                      {session.guaranteeStatus === 'APPROVED' ? '$250.000' : '$0'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400 font-medium">Estado de Validación</span>
                    <span className={`text-[10px] font-black uppercase ${
                      session.guaranteeStatus === 'APPROVED' ? 'text-emerald-500' : 
                      session.guaranteeStatus === 'PENDING' ? 'text-amber-500' : 'text-gray-300'
                    }`}>
                      {session.guaranteeStatus || 'Sin registro'}
                    </span>
                  </div>
                  <div className="pt-5 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-xs font-black text-gray-900 uppercase">Total Disponible</span>
                    <span className="text-lg font-black text-[#003399]">
                      {session.guaranteeStatus === 'APPROVED' ? '$250.000' : '$0'}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab('guarantees')}
                  className="w-full mt-8 bg-gray-50 text-gray-500 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition border border-gray-100"
                >
                  Gestionar Garantías
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA: MIS GARANTÍAS (Respuesta a la pregunta del usuario) */}
        {activeTab === 'guarantees' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                   <h3 className="text-xl font-black text-gray-900 mb-2">Estado de tus Garantías</h3>
                   <p className="text-sm text-gray-400 font-medium">Monitorea tus depósitos y habilitaciones para pujar.</p>
                </div>
                <button onClick={() => onNavigate('register')} className="bg-[#003399] text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/10 hover:bg-blue-800 transition">
                   <i className="fas fa-upload mr-2"></i> Subir Nueva Garantía
                </button>
              </div>

              {/* Status Stepper si hay algo pendiente */}
              {session.guaranteeStatus === 'PENDING' && (
                <div className="mb-12 bg-blue-50/50 p-8 rounded-[2rem] border border-blue-100">
                   <div className="flex items-center justify-between max-w-2xl mx-auto">
                      <div className="flex flex-col items-center">
                         <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg"><i className="fas fa-check text-xs"></i></div>
                         <span className="text-[10px] font-black text-blue-900 uppercase mt-2">Subida</span>
                      </div>
                      <div className="h-0.5 flex-grow bg-blue-200 mx-4"></div>
                      <div className="flex flex-col items-center">
                         <div className="w-10 h-10 bg-white border-4 border-blue-400 text-blue-600 rounded-full flex items-center justify-center animate-pulse"><i className="fas fa-search text-xs"></i></div>
                         <span className="text-[10px] font-black text-blue-600 uppercase mt-2">En Revisión</span>
                      </div>
                      <div className="h-0.5 flex-grow bg-gray-200 mx-4"></div>
                      <div className="flex flex-col items-center">
                         <div className="w-10 h-10 bg-white border-2 border-gray-200 text-gray-300 rounded-full flex items-center justify-center"><i className="fas fa-unlock text-xs"></i></div>
                         <span className="text-[10px] font-black text-gray-300 uppercase mt-2">Habilitado</span>
                      </div>
                   </div>
                   <p className="text-center text-xs text-blue-800 font-medium mt-8">
                     Estamos validando tu comprobante de Banco Estado por $250.000. Tiempo estimado: 2 horas hábiles.
                   </p>
                </div>
              )}

              {/* Tabla de Historial de Garantías */}
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                          <th className="px-6 py-4">Fecha</th>
                          <th className="px-6 py-4">Concepto</th>
                          <th className="px-6 py-4">Institución</th>
                          <th className="px-6 py-4">Monto</th>
                          <th className="px-6 py-4">Estado</th>
                          <th className="px-6 py-4 text-right">Comprobante</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                       {session.guaranteeStatus !== 'NONE' ? (
                          <tr className="hover:bg-gray-50 transition">
                             <td className="px-6 py-6 text-xs text-gray-600 font-medium">01 Mar 2024</td>
                             <td className="px-6 py-6">
                                <p className="text-xs font-black text-gray-900">Garantía Global de Participación</p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">Ref: V-992211</p>
                             </td>
                             <td className="px-6 py-6 text-xs font-bold text-gray-500">Banco Estado</td>
                             <td className="px-6 py-6 text-xs font-black text-gray-900">$250.000</td>
                             <td className="px-6 py-6">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                  session.guaranteeStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                                  session.guaranteeStatus === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                }`}>
                                   {session.guaranteeStatus === 'APPROVED' ? 'Validado' : 
                                    session.guaranteeStatus === 'PENDING' ? 'Pendiente' : 'Rechazado'}
                                </span>
                             </td>
                             <td className="px-6 py-6 text-right">
                                <button className="text-blue-600 hover:text-blue-800 transition"><i className="fas fa-file-invoice-dollar text-xl"></i></button>
                             </td>
                          </tr>
                       ) : (
                          <tr>
                             <td colSpan={6} className="px-6 py-20 text-center">
                                <div className="max-w-xs mx-auto text-gray-300">
                                   <i className="fas fa-shield-blank text-4xl mb-4"></i>
                                   <p className="text-sm font-black uppercase tracking-widest">Sin depósitos registrados</p>
                                   <p className="text-[10px] mt-2 font-medium">Debes habilitar una garantía para poder participar en los remates.</p>
                                </div>
                             </td>
                          </tr>
                       )}
                    </tbody>
                 </table>
              </div>
            </div>

            {/* Information Card */}
            <div className="bg-amber-50 border border-amber-100 p-8 rounded-[3rem] flex items-start space-x-6">
               <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 shadow-sm">
                  <i className="fas fa-info-circle text-xl"></i>
               </div>
               <div className="flex-grow">
                  <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest mb-2">Sobre las Garantías (RF-011)</h4>
                  <p className="text-xs text-amber-800 leading-relaxed opacity-80">
                    Las garantías son globales. Una vez validadas, podrás pujar en cualquier lote activo siempre que tu saldo disponible cubra los requisitos. Al finalizar el remate, si no resultaste ganador, el monto es íntegramente devuelto o puede quedar como saldo para futuros eventos.
                  </p>
               </div>
               <button className="text-xs font-black text-amber-600 hover:underline uppercase tracking-widest">Ver Normativa</button>
            </div>
          </div>
        )}

        {/* VISTA: MIS PUJAS */}
        {activeTab === 'bids' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest">
                Seguimiento de Ofertas Activas
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white">
                    <th className="px-8 py-5">Lote / Descripción</th>
                    <th className="px-8 py-5 text-center">Tu Oferta</th>
                    <th className="px-8 py-5 text-center">Estado Puja</th>
                    <th className="px-8 py-5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {activePujas.length > 0 ? activePujas.map(lot => {
                    const userIsWinning = lot.bids.length > 0 && lot.bids[0].bidderAlias === userAlias;
                    return (
                      <tr key={lot.id} className="hover:bg-blue-50/10 transition group">
                        <td className="px-8 py-5">
                          <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onSelectLot(lot.id)}>
                            <img src={lot.imageUrl} className="w-12 h-12 rounded-xl object-cover shadow-sm border border-gray-100" />
                            <div>
                              <span className="text-xs font-black text-gray-900 block group-hover:text-[#003399] transition mb-0.5">{lot.title}</span>
                              <span className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">ID: {lot.id} • {lot.category}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <span className="text-xs font-black text-[#003399] tabular-nums">
                            ${lot.bids.find(b => b.bidderAlias === userAlias)?.amount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                            userIsWinning ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-orange-50 text-orange-700 border border-orange-100'
                          }`}>
                            <i className={`fas ${userIsWinning ? 'fa-check' : 'fa-arrow-up'} mr-1.5`}></i>
                            {userIsWinning ? 'Ganando' : 'Superado'}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <button onClick={() => onSelectLot(lot.id)} className="bg-white border border-gray-200 text-[#003399] px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-[#003399] transition shadow-sm">
                            Pujar
                          </button>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="max-w-xs mx-auto">
                          <i className="fas fa-gavel text-4xl text-gray-100 mb-4"></i>
                          <p className="text-gray-400 font-bold text-sm">No tienes pujas activas en este momento.</p>
                          <button onClick={() => onNavigate('showcase')} className="mt-6 text-[#003399] text-[10px] font-black uppercase tracking-widest hover:underline">Explorar Bienes</button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VISTA: FAVORITOS */}
        {activeTab === 'wishlist' && (
          <div className="animate-fadeIn">
            {wishlistLots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {wishlistLots.map(lot => (
                  <LotCard 
                    key={lot.id} 
                    lot={lot} 
                    role={UserRole.PARTICIPANT} 
                    onClick={() => onSelectLot(lot.id)}
                    isWishlisted={true}
                    onToggleWishlist={() => onToggleWishlist(lot.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-[3rem] p-24 text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
                  <i className="far fa-heart text-3xl text-gray-200"></i>
                </div>
                <h4 className="text-gray-900 font-black mb-2 uppercase tracking-widest text-xs">Tu lista está vacía</h4>
                <p className="text-gray-400 text-sm font-medium mb-8">Guarda los lotes que te interesan para hacerles seguimiento.</p>
                <button onClick={() => onNavigate('showcase')} className="bg-[#003399] text-white px-10 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-800 transition shadow-xl shadow-blue-900/10">Ir a la Vitrina</button>
              </div>
            )}
          </div>
        )}

        {/* VISTA: ADJUDICACIONES */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 bg-gray-50/30">
              <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest">Historial de Bienes Adjudicados</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white">
                    <th className="px-8 py-5">Lote</th>
                    <th className="px-8 py-5 text-center">Monto Final</th>
                    <th className="px-8 py-5 text-center">Estado Pago</th>
                    <th className="px-8 py-5 text-right">Documentación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {adjudicatedLots.length > 0 ? adjudicatedLots.map(lot => (
                    <tr key={lot.id} className="hover:bg-emerald-50/10 transition group">
                      <td className="px-8 py-5">
                        <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onSelectLot(lot.id)}>
                          <img src={lot.imageUrl} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                          <div>
                            <span className="text-xs font-black text-gray-900 block group-hover:text-emerald-600 transition mb-0.5">{lot.title}</span>
                            <span className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">ID: {lot.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-center text-xs font-black text-gray-900 tabular-nums">${lot.currentPrice.toLocaleString()}</td>
                      <td className="px-8 py-5 text-center">
                        <span className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-[9px] font-black uppercase tracking-widest border border-blue-100">
                          Esperando Saldo
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button className="bg-[#003399] text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-800 transition shadow-lg shadow-blue-900/10">
                          Pagar Ahora
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="max-w-xs mx-auto">
                          <i className="fas fa-trophy text-4xl text-gray-100 mb-4"></i>
                          <p className="text-gray-400 font-bold text-sm">Aún no has ganado ninguna subasta.</p>
                          <p className="text-[10px] text-gray-300 mt-2 uppercase font-black tracking-widest">¡Tu oportunidad llegará!</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantDashboard;
