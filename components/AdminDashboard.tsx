
import React, { useState, useMemo } from 'react';
import { Lot, LotStatus, Bid, UserRole, UserSession, Agency, GuaranteeRequest } from '../types';
import { MOCK_AGENCIES, MOCK_GUARANTEE_REQUESTS } from '../mockData';

interface AdminDashboardProps {
  lots: Lot[];
  session: UserSession;
  onAddLot?: (lot: Lot) => void;
  onDeleteLot?: (id: string) => void;
}

type AdminTab = 'config' | 'guarantees' | 'agencies';

const categories = ['Tecnología', 'Oficina', 'Mobiliario', 'Maquinaria', 'Vehículos'];
const regions = ['Región Metropolitana', 'Región de Valparaíso', 'Región del Biobío', 'Región de Antofagasta', 'Otras Regiones'];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ lots, session, onAddLot, onDeleteLot }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('config');
  const [showLotForm, setShowLotForm] = useState(false);
  const [agencies] = useState<Agency[]>(MOCK_AGENCIES);
  const [guaranteeRequests] = useState<GuaranteeRequest[]>(MOCK_GUARANTEE_REQUESTS);
  
  // Filtros Generales
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategory, setAdminCategory] = useState('Todas');
  const [adminAgency, setAdminAgency] = useState('Todos');
  
  // Filtros de Garantías
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filtro de Organismos
  const [agencySearch, setAgencySearch] = useState('');

  // Estado del formulario de lote
  const [newLotUrl, setNewLotUrl] = useState('');
  const [formData, setFormData] = useState<Partial<Lot>>({
    title: '',
    category: 'Tecnología',
    region: 'Región Metropolitana',
    basePrice: 0,
    ownerAgency: agencies[0]?.name || '',
    origin: 'Baja Fiscal',
    description: '',
    technicalReport: '',
    circularPath: '',
    imageUrls: [],
    status: LotStatus.PENDING,
    startTime: new Date(),
    endTime: new Date(Date.now() + 604800000)
  });

  const isAuditor = session.role === UserRole.AUDITOR;

  const handleAddImageUrl = () => {
    if (newLotUrl && !formData.imageUrls?.includes(newLotUrl)) {
      setFormData(prev => ({
        ...prev,
        imageUrls: [...(prev.imageUrls || []), newLotUrl]
      }));
      setNewLotUrl('');
    }
  };

  const removeImageUrl = (url: string) => {
    setFormData(prev => ({
      ...prev,
      imageUrls: prev.imageUrls?.filter(u => u !== url)
    }));
  };

  const handleSaveLot = () => {
    if (!formData.title || !formData.basePrice || !formData.imageUrls?.length) {
      alert("Por favor complete título, precio base y al menos una imagen.");
      return;
    }
    const lotToAdd: Lot = {
      id: `L-${Math.floor(1000 + Math.random() * 9000)}`,
      title: formData.title!,
      description: formData.description || '',
      category: formData.category!,
      region: formData.region!,
      basePrice: Number(formData.basePrice),
      currentPrice: Number(formData.basePrice),
      imageUrls: formData.imageUrls!,
      status: formData.status!,
      startTime: formData.startTime!,
      endTime: formData.endTime!,
      bids: [],
      ownerAgency: formData.ownerAgency!,
      origin: formData.origin as any,
      technicalReport: formData.technicalReport || '',
      circularPath: formData.circularPath || ''
    };
    onAddLot?.(lotToAdd);
    setShowLotForm(false);
  };

  const filteredLots = useMemo(() => {
    return lots.filter(l => {
      const matchesSearch = l.title.toLowerCase().includes(adminSearch.toLowerCase()) || l.id.toLowerCase().includes(adminSearch.toLowerCase());
      const matchesCategory = adminCategory === 'Todas' || l.category === adminCategory;
      const matchesAgency = adminAgency === 'Todos' || l.ownerAgency === adminAgency;
      return matchesSearch && matchesCategory && matchesAgency;
    });
  }, [lots, adminSearch, adminCategory, adminAgency]);

  const filteredGuarantees = useMemo(() => {
    return guaranteeRequests.filter(g => 
      g.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      g.userRut.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [guaranteeRequests, searchQuery]);

  const filteredAgencies = useMemo(() => {
    return agencies.filter(a => 
      a.name.toLowerCase().includes(agencySearch.toLowerCase()) || 
      a.rut.includes(agencySearch) ||
      a.contactName.toLowerCase().includes(agencySearch.toLowerCase())
    );
  }, [agencies, agencySearch]);

  const pendingGuarantees = guaranteeRequests.filter(g => g.status === 'PENDING').length;

  const guaranteeStats = useMemo(() => {
    const pending = guaranteeRequests.filter(g => g.status === 'PENDING');
    const totalPendingAmount = pending.reduce((sum, g) => sum + g.amount, 0);
    const approvedToday = guaranteeRequests.filter(g => g.status === 'APPROVED').length;
    return { pendingCount: pending.length, totalPendingAmount, approvedToday };
  }, [guaranteeRequests]);

  const agencyStats = useMemo(() => {
    const total = agencies.length;
    const verified = agencies.filter(a => a.bankStatus === 'COMPLETO').length;
    const pending = total - verified;
    return { total, verified, pending };
  }, [agencies]);

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-[#f8fafc]">
      {/* Sidebar UX Mejorada - Alineación Corregida a la Izquierda */}
      <aside className="w-80 bg-white border-r border-slate-200 p-8 flex flex-col space-y-4 sticky top-20 h-[calc(100vh-80px)]">
        <div className="mb-10 px-2">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Administración DICREP</p>
           <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-[#003399] flex items-center justify-center text-white shadow-lg">
                 <i className="fas fa-user-shield"></i>
              </div>
              <div className="overflow-hidden">
                 <p className="text-xs font-black text-slate-900 leading-none truncate">{session.name}</p>
                 <p className="text-[9px] text-slate-500 font-bold mt-1 uppercase">Sede Central</p>
              </div>
           </div>
        </div>

        <nav className="flex flex-col space-y-3">
          <button 
            onClick={() => setActiveTab('config')}
            className={`group flex items-center space-x-4 px-8 py-5 rounded-[1.8rem] transition-all duration-300 ${
              activeTab === 'config' 
              ? 'bg-[#003399] text-white shadow-2xl shadow-blue-900/30' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <i className="fas fa-layer-group text-lg w-6 text-center"></i>
            <span className="text-sm font-black tracking-tight">Gestión de Activos</span>
          </button>

          <button 
            onClick={() => setActiveTab('guarantees')}
            className={`group flex items-center space-x-4 px-8 py-5 rounded-[1.8rem] transition-all duration-300 relative ${
              activeTab === 'guarantees' 
              ? 'bg-[#003399] text-white shadow-2xl shadow-blue-900/30' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <i className="fas fa-shield-halved text-lg w-6 text-center"></i>
            <span className="text-sm font-black tracking-tight">Validar Garantías</span>
            {pendingGuarantees > 0 && (
              <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-[#ef3340] w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-md">
                {pendingGuarantees}
              </div>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('agencies')}
            className={`group flex items-center space-x-4 px-8 py-5 rounded-[1.8rem] transition-all duration-300 ${
              activeTab === 'agencies' 
              ? 'bg-[#003399] text-white shadow-2xl shadow-blue-900/30' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <i className="fas fa-university text-lg w-6 text-center"></i>
            <span className="text-sm font-black tracking-tight">Org. Enajenantes</span>
          </button>
        </nav>

        <div className="mt-auto p-6 bg-blue-50/50 rounded-[2rem] border border-blue-100/50">
           <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-2">Ayuda Técnica</p>
           <p className="text-[9px] text-blue-700 font-bold leading-relaxed">¿Problemas con la carga masiva? Contacta a soporte TI DICREP.</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-12 overflow-y-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
              {activeTab === 'config' && 'Control de Catálogo'}
              {activeTab === 'guarantees' && 'Validación de Garantías'}
              {activeTab === 'agencies' && 'Organismos Fiscales'}
            </h2>
            <div className="flex items-center space-x-2 mt-2">
               <span className="w-2 h-2 bg-[#ef3340] rounded-full"></span>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Entorno de Producción • DICREP Chile</p>
            </div>
          </div>
          {activeTab === 'config' && !showLotForm && (
            <button 
              onClick={() => setShowLotForm(true)}
              className="bg-[#003399] text-white px-12 py-5 rounded-[1.8rem] text-xs font-black uppercase tracking-widest shadow-2xl shadow-blue-900/30 hover:bg-blue-800 transition transform hover:-translate-y-1"
            >
              <i className="fas fa-plus mr-3"></i> Crear Nuevo Lote
            </button>
          )}
        </header>

        {activeTab === 'config' && (
          <div className="animate-fadeIn">
            {showLotForm ? (
              <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl overflow-hidden animate-slideUp">
                <div className="bg-[#003399] p-12 text-white flex justify-between items-center">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Ingreso de Activo</h3>
                    <p className="text-blue-200 text-xs font-medium mt-1 uppercase tracking-widest">Formulario de registro fiscal estandarizado</p>
                  </div>
                  <button onClick={() => setShowLotForm(false)} className="w-14 h-14 bg-white/10 hover:bg-white/20 rounded-[1.5rem] transition flex items-center justify-center">
                    <i className="fas fa-times text-xl"></i>
                  </button>
                </div>

                <div className="p-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
                  <div className="lg:col-span-8 space-y-12">
                    <section className="space-y-8">
                      <h4 className="text-xs font-black text-[#003399] uppercase tracking-[0.2em] border-l-4 border-[#003399] pl-6">I. Información Básica</h4>
                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Nombre Comercial del Lote *</label>
                          <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-sm font-bold outline-none focus:bg-white focus:ring-2 focus:ring-[#003399]/10 transition" placeholder="Ej: Lote 15 Notebooks Corporativos" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Categoría Fiscal</label>
                          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-sm font-bold outline-none cursor-pointer">
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Organismo enajenante</label>
                          <select value={formData.ownerAgency} onChange={e => setFormData({...formData, ownerAgency: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-sm font-bold outline-none cursor-pointer">
                            {agencies.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                          </select>
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Ubicación / Región</label>
                          <select value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-sm font-bold outline-none cursor-pointer">
                            {regions.map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-8">
                      <h4 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] border-l-4 border-emerald-500 pl-6">II. Galería y Archivos Visuales</h4>
                      <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6">
                        <div className="flex gap-4">
                          <input type="text" value={newLotUrl} onChange={e => setNewLotUrl(e.target.value)} className="flex-grow bg-white border border-slate-200 p-5 rounded-2xl text-sm outline-none font-medium" placeholder="Ingrese URL de la imagen (JPG, PNG)..." />
                          <button onClick={handleAddImageUrl} className="bg-slate-900 text-white px-10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition shadow-lg">Agregar</button>
                        </div>
                        <div className="grid grid-cols-4 gap-4">
                          {formData.imageUrls?.map((url, i) => (
                            <div key={i} className="relative aspect-video rounded-2xl overflow-hidden border-2 border-white shadow-sm group">
                              <img src={url} className="w-full h-full object-cover" />
                              <button onClick={() => removeImageUrl(url)} className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                                <i className="fas fa-trash-alt text-lg"></i>
                              </button>
                            </div>
                          ))}
                          {(!formData.imageUrls || formData.imageUrls.length === 0) && (
                            <div className="col-span-4 py-16 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300">
                               <i className="fas fa-images text-4xl mb-4 opacity-50"></i>
                               <p className="text-[10px] font-black uppercase tracking-widest">Sin imágenes seleccionadas</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </section>

                    <section className="space-y-8">
                      <h4 className="text-xs font-black text-amber-600 uppercase tracking-[0.2em] border-l-4 border-amber-500 pl-6">III. Parámetros Económicos</h4>
                      <div className="space-y-6">
                        <div className="space-y-3">
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Postura Mínima (Precio Base CL$) *</label>
                           <input type="number" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: parseInt(e.target.value) || 0})} className="w-full bg-slate-50 border border-slate-100 p-8 rounded-2xl text-4xl font-black outline-none tabular-nums focus:bg-white focus:ring-2 focus:ring-amber-500/10 transition" placeholder="0" />
                        </div>
                        <div className="space-y-3">
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Memoria Descriptiva</label>
                           <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-6 rounded-2xl text-sm font-medium outline-none h-40 focus:bg-white focus:ring-2 focus:ring-[#003399]/10 transition" placeholder="Detalle técnico y comercial para los postores..." />
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="lg:col-span-4">
                    <div className="sticky top-10 space-y-8">
                      <div className="bg-slate-900 p-10 rounded-[3rem] text-white space-y-8 shadow-2xl relative overflow-hidden">
                         <div className="relative z-10">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4">Revisión de Registro</p>
                            <div className="space-y-5">
                               <div className="flex justify-between items-center text-xs border-b border-white/10 pb-4">
                                  <span className="text-slate-400">Total Imágenes:</span> 
                                  <span className="font-black text-blue-200">{formData.imageUrls?.length || 0} cargadas</span>
                               </div>
                               <div className="flex justify-between items-center text-xs border-b border-white/10 pb-4">
                                  <span className="text-slate-400">Región Fiscal:</span> 
                                  <span className="font-black">{formData.region}</span>
                               </div>
                               <div className="flex justify-between items-center text-xs pb-4">
                                  <span className="text-slate-400">Estado Inicial:</span> 
                                  <span className="font-black text-amber-400">Pendiente</span>
                               </div>
                            </div>
                         </div>
                         <div className="relative z-10 pt-6 space-y-4">
                            <button onClick={handleSaveLot} className="w-full bg-white text-slate-900 py-6 rounded-[1.8rem] text-xs font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                               Publicar Registro
                            </button>
                            <button onClick={() => setShowLotForm(false)} className="w-full py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-red-400 transition">
                               Cancelar y Borrar
                            </button>
                         </div>
                         <i className="fas fa-file-contract absolute -right-12 -bottom-12 text-[15rem] text-white/5"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                 <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-8">
                    <div className="relative flex-grow">
                      <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"></i>
                      <input type="text" placeholder="Filtrar por ID, título o descripción..." value={adminSearch} onChange={e => setAdminSearch(e.target.value)} className="w-full bg-slate-50 border border-slate-100 pl-16 pr-8 py-5 rounded-[1.8rem] text-sm font-medium outline-none focus:bg-white focus:ring-4 focus:ring-[#003399]/5 transition" />
                    </div>
                    <div className="flex gap-4">
                      <select value={adminCategory} onChange={e => setAdminCategory(e.target.value)} className="bg-white border border-slate-200 px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest outline-none transition cursor-pointer hover:bg-slate-50">
                          <option value="Todas">Categorías</option>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                 </div>

                 <div className="bg-white rounded-[3.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                       <thead>
                          <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                             <th className="px-10 py-6">Previsualización</th>
                             <th className="px-10 py-6">ID / Descripción</th>
                             <th className="px-10 py-6">Monto Mínimo</th>
                             <th className="px-10 py-6">Origen Fiscal</th>
                             <th className="px-10 py-6">Estado</th>
                             <th className="px-10 py-6 text-right">Control</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                          {filteredLots.map(lot => (
                             <tr key={lot.id} className="hover:bg-slate-50/50 transition group">
                                <td className="px-10 py-6">
                                   <div className="w-16 h-12 rounded-[1rem] overflow-hidden border border-slate-100 shadow-sm relative">
                                      <img src={lot.imageUrls[0]} className="w-full h-full object-cover" />
                                      {lot.imageUrls.length > 1 && (
                                        <div className="absolute top-0 right-0 bg-[#003399] text-white text-[8px] font-black px-1 rounded-bl-md">
                                          +{lot.imageUrls.length - 1}
                                        </div>
                                      )}
                                   </div>
                                </td>
                                <td className="px-10 py-6">
                                   <p className="text-[10px] font-black text-[#003399] uppercase tracking-tighter mb-1">{lot.id}</p>
                                   <p className="text-xs font-black text-slate-800 line-clamp-1 group-hover:text-[#003399] transition">{lot.title}</p>
                                </td>
                                <td className="px-10 py-6 text-sm font-black text-slate-900 tabular-nums">${lot.basePrice.toLocaleString('es-CL')}</td>
                                <td className="px-10 py-6 text-[10px] font-bold text-slate-500 uppercase">{lot.ownerAgency}</td>
                                <td className="px-10 py-6">
                                   <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase ${
                                     lot.status === LotStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                   }`}>{lot.status}</span>
                                </td>
                                <td className="px-10 py-6 text-right">
                                   <div className="flex justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button className="w-11 h-11 flex items-center justify-center text-slate-400 hover:bg-white hover:text-[#003399] hover:shadow-xl rounded-xl transition border border-transparent"><i className="fas fa-edit"></i></button>
                                      <button onClick={() => onDeleteLot?.(lot.id)} className="w-11 h-11 flex items-center justify-center text-slate-400 hover:bg-white hover:text-[#ef3340] hover:shadow-xl rounded-xl transition border border-transparent"><i className="fas fa-trash-alt"></i></button>
                                   </div>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'guarantees' && (
          <div className="animate-fadeIn space-y-10">
              {/* Garantías Stats Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center space-x-6">
                  <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-inner">
                    <i className="fas fa-clock-rotate-left"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pendientes de Revisión</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">{guaranteeStats.pendingCount}</p>
                  </div>
                </div>
                <div className="bg-[#003399] p-8 rounded-[2.5rem] shadow-2xl shadow-blue-900/20 flex items-center space-x-6 relative overflow-hidden">
                  <div className="w-16 h-16 bg-white/10 text-white rounded-[1.5rem] flex items-center justify-center text-2xl relative z-10">
                    <i className="fas fa-coins"></i>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1">Monto en Validación</p>
                    <p className="text-3xl font-black text-white tracking-tighter tabular-nums">${guaranteeStats.totalPendingAmount.toLocaleString('es-CL')}</p>
                  </div>
                  <i className="fas fa-shield-halved absolute -right-8 -bottom-8 text-8xl text-white/5"></i>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center space-x-6">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-inner">
                    <i className="fas fa-check-double"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Validadas Hoy</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">{guaranteeStats.approvedToday}</p>
                  </div>
                </div>
              </div>

              {/* Filtro de Búsqueda */}
              <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex items-center">
                 <div className="relative flex-grow">
                    <i className="fas fa-search absolute left-8 top-1/2 -translate-y-1/2 text-slate-300 text-lg"></i>
                    <input 
                      type="text" 
                      placeholder="Buscar por Nombre del interesado, RUT o Número de Comprobante Bancario..." 
                      value={searchQuery} 
                      onChange={e => setSearchQuery(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 pl-18 pr-8 py-6 rounded-[2rem] text-sm font-medium outline-none focus:bg-white focus:ring-4 focus:ring-[#003399]/5 transition" 
                    />
                 </div>
              </div>

              {/* Tabla Principal de Garantías Refinada */}
              <div className="bg-white rounded-[4rem] shadow-sm border border-slate-100 overflow-hidden">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                          <th className="px-12 py-8">Solicitante</th>
                          <th className="px-12 py-8 text-center">Declaración Financiera</th>
                          <th className="px-12 py-8 text-center">Referencia de Pago</th>
                          <th className="px-12 py-8">Estado Actual</th>
                          <th className="px-12 py-8 text-right">Acciones de Control</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {filteredGuarantees.length > 0 ? filteredGuarantees.map(g => (
                          <tr key={g.id} className="hover:bg-blue-50/20 transition-all group duration-300">
                             <td className="px-12 py-10">
                                <div className="flex items-center space-x-4">
                                   <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-[#003399] font-black text-lg group-hover:bg-white group-hover:shadow-md transition">
                                      {g.userName.charAt(0)}
                                   </div>
                                   <div>
                                      <p className="text-base font-black text-slate-900 group-hover:text-[#003399] transition">{g.userName}</p>
                                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{g.userRut}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-12 py-10 text-center">
                                <p className="text-xl font-black text-[#003399] tabular-nums tracking-tighter">${g.amount.toLocaleString('es-CL')}</p>
                                <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Habilitación Global</p>
                             </td>
                             <td className="px-12 py-10 text-center">
                                <div className="inline-block text-left">
                                   <p className="text-xs font-black text-slate-700 uppercase">{g.bankName}</p>
                                   <div className="flex items-center mt-1.5 space-x-2">
                                      <span className="text-[10px] bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg font-black tracking-widest border border-blue-100">#{g.voucherId}</span>
                                      <button className="text-slate-300 hover:text-blue-500 transition"><i className="fas fa-external-link-alt text-[10px]"></i></button>
                                   </div>
                                </div>
                             </td>
                             <td className="px-12 py-10">
                                <div className={`inline-flex items-center px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all shadow-sm ${
                                   g.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse' : 
                                   g.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                                }`}>
                                   <i className={`fas ${g.status === 'PENDING' ? 'fa-spinner fa-spin' : g.status === 'APPROVED' ? 'fa-check-circle' : 'fa-times-circle'} mr-2.5`}></i>
                                   {g.status === 'PENDING' ? 'En Revisión' : g.status === 'APPROVED' ? 'Validada' : 'Rechazada'}
                                </div>
                             </td>
                             <td className="px-12 py-10 text-right">
                                <div className="flex justify-end space-x-4 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-0 translate-x-4">
                                   {!isAuditor && (
                                      <>
                                         <button className="w-14 h-14 flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-[1.2rem] hover:bg-emerald-600 hover:text-white transition-all shadow-lg hover:shadow-emerald-500/30 border border-emerald-100" title="Validar Depósito">
                                            <i className="fas fa-check text-lg"></i>
                                         </button>
                                         <button className="w-14 h-14 flex items-center justify-center bg-red-50 text-red-600 rounded-[1.2rem] hover:bg-red-600 hover:text-white transition-all shadow-lg hover:shadow-red-500/30 border border-red-100" title="Rechazar Declaración">
                                            <i className="fas fa-times text-lg"></i>
                                         </button>
                                      </>
                                   )}
                                   <button className="w-14 h-14 flex items-center justify-center bg-white text-slate-400 rounded-[1.2rem] hover:bg-slate-900 hover:text-white transition-all shadow-sm border border-slate-100" title="Ver Comprobante">
                                      <i className="fas fa-file-invoice-dollar text-lg"></i>
                                   </button>
                                </div>
                             </td>
                          </tr>
                       )) : (
                        <tr>
                          <td colSpan={5} className="px-12 py-40 text-center">
                             <div className="max-w-md mx-auto text-slate-300">
                                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                                   <i className="fas fa-shield-slash text-4xl opacity-50"></i>
                                </div>
                                <h4 className="text-xl font-black text-slate-400 uppercase tracking-widest mb-2">Sin registros coincidentes</h4>
                                <p className="text-sm font-medium text-slate-400 mb-8 leading-relaxed">No hemos encontrado solicitudes de garantía que coincidan con los parámetros de búsqueda actuales.</p>
                                <button onClick={() => setSearchQuery('')} className="bg-slate-100 text-slate-600 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition">Reiniciar Búsqueda</button>
                             </div>
                          </td>
                        </tr>
                       )}
                    </tbody>
                 </table>
              </div>

              {/* Tips de Seguridad */}
              <div className="bg-blue-900 rounded-[4rem] p-12 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-2xl shadow-blue-900/40">
                 <div className="relative z-10 flex items-center space-x-8 max-w-2xl">
                    <div className="w-20 h-20 bg-white/10 rounded-[2rem] flex items-center justify-center text-3xl flex-shrink-0">
                       <i className="fas fa-shield-check"></i>
                    </div>
                    <div>
                       <h4 className="text-2xl font-black tracking-tight mb-2">Protocolo de Verificación Bancaria</h4>
                       <p className="text-blue-200 text-sm font-medium opacity-80 leading-relaxed">
                          Recuerda contrastar siempre el ID de voucher con el portal de conciliación de Banco Estado antes de autorizar pujas superiores a 1.000 UTM.
                       </p>
                    </div>
                 </div>
                 <button className="relative z-10 mt-8 md:mt-0 bg-white text-blue-900 px-12 py-5 rounded-[1.8rem] text-xs font-black uppercase tracking-widest hover:bg-blue-50 transition shadow-xl transform active:scale-95">
                    Manual de Auditoría
                 </button>
                 <i className="fas fa-vault absolute -right-20 -top-20 text-[20rem] text-white/5 pointer-events-none"></i>
              </div>
          </div>
        )}

        {activeTab === 'agencies' && (
           <div className="animate-fadeIn space-y-10">
              {/* Stats Bar para Organismos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center space-x-6">
                  <div className="w-14 h-14 bg-blue-50 text-[#003399] rounded-2xl flex items-center justify-center text-xl">
                    <i className="fas fa-university"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Organismos</p>
                    <p className="text-3xl font-black text-slate-900">{agencyStats.total}</p>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center space-x-6">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl">
                    <i className="fas fa-check-double"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cuentas Verificadas</p>
                    <p className="text-3xl font-black text-slate-900">{agencyStats.verified}</p>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center space-x-6">
                  <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-xl">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pendientes Datos Bancos</p>
                    <p className="text-3xl font-black text-slate-900">{agencyStats.pending}</p>
                  </div>
                </div>
              </div>

              {/* Filtro y Búsqueda */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
                 <div className="relative">
                    <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"></i>
                    <input 
                      type="text" 
                      placeholder="Buscar por Nombre, RUT o Contacto técnico..." 
                      value={agencySearch} 
                      onChange={e => setAgencySearch(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-100 pl-16 pr-8 py-5 rounded-[2rem] text-sm font-medium outline-none focus:bg-white focus:ring-4 focus:ring-[#003399]/5 transition" 
                    />
                 </div>
              </div>

              {/* Tabla de Organismos Refinada */}
              <div className="bg-white rounded-[3.5rem] shadow-sm border border-slate-100 overflow-hidden">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                          <th className="px-10 py-6">Organismo / Institución</th>
                          <th className="px-10 py-6">RUT</th>
                          <th className="px-10 py-6">Contacto Técnico</th>
                          <th className="px-10 py-6 text-center">Estado Bancario</th>
                          <th className="px-10 py-6 text-right">Acciones</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {filteredAgencies.length > 0 ? filteredAgencies.map(a => (
                          <tr key={a.id} className="hover:bg-slate-50/50 transition group">
                             <td className="px-10 py-8">
                                <div className="flex items-center space-x-4">
                                   <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-[#003399] font-black text-lg">
                                      {a.name.charAt(0)}
                                   </div>
                                   <div>
                                      <p className="text-sm font-black text-slate-900 group-hover:text-[#003399] transition">{a.name}</p>
                                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-widest">ID: {a.id}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-10 py-8">
                                <span className="bg-slate-100 px-3 py-1.5 rounded-lg text-[11px] font-black text-slate-600 tracking-wider">
                                   {a.rut}
                                </span>
                             </td>
                             <td className="px-10 py-8">
                                <div className="space-y-1">
                                   <p className="text-xs font-black text-slate-800">{a.contactName}</p>
                                   <p className="text-[10px] text-blue-500 font-bold lowercase">{a.email}</p>
                                </div>
                             </td>
                             <td className="px-10 py-8 text-center">
                                <div className={`inline-flex items-center px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition shadow-sm ${
                                   a.bankStatus === 'COMPLETO' 
                                   ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                   : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                   <i className={`fas ${a.bankStatus === 'COMPLETO' ? 'fa-check-circle' : 'fa-clock'} mr-2`}></i>
                                   {a.bankStatus === 'COMPLETO' ? 'Verificado' : 'Pendiente'}
                                </div>
                             </td>
                             <td className="px-10 py-8 text-right">
                                <div className="flex justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button className="w-11 h-11 flex items-center justify-center bg-white text-slate-400 hover:text-[#003399] hover:shadow-xl rounded-[1.2rem] transition border border-slate-100" title="Editar Datos">
                                      <i className="fas fa-pencil-alt text-xs"></i>
                                   </button>
                                   <button className="w-11 h-11 flex items-center justify-center bg-white text-slate-400 hover:text-blue-600 hover:shadow-xl rounded-[1.2rem] transition border border-slate-100" title="Configurar Cuentas">
                                      <i className="fas fa-university text-xs"></i>
                                   </button>
                                   <button className="w-11 h-11 flex items-center justify-center bg-white text-slate-400 hover:text-[#ef3340] hover:shadow-xl rounded-[1.2rem] transition border border-slate-100" title="Desvincular">
                                      <i className="fas fa-unlink text-xs"></i>
                                   </button>
                                </div>
                             </td>
                          </tr>
                       )) : (
                        <tr>
                           <td colSpan={5} className="px-10 py-32 text-center">
                              <div className="max-w-xs mx-auto text-slate-300">
                                 <i className="fas fa-building-circle-exclamation text-5xl mb-6 opacity-50"></i>
                                 <p className="text-xs font-black uppercase tracking-[0.2em]">No se encontraron organismos registrados</p>
                                 <button onClick={() => setAgencySearch('')} className="mt-4 text-[#003399] font-bold text-[10px] uppercase hover:underline">Limpiar búsqueda</button>
                              </div>
                           </td>
                        </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
