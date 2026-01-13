
import React, { useState, useRef, useEffect } from 'react';
import { UserRole, UserSession } from '../types';

interface NavbarProps {
  session: UserSession;
  setRole: (role: UserRole) => void;
  onNavigate: (view: any) => void;
}

const DicrepLogo: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <div className="flex flex-col items-start select-none">
    <div className="flex w-full h-1.5 mb-1">
      <div className="w-1/2 bg-[#003399]"></div>
      <div className="w-1/2 bg-[#ef3340]"></div>
    </div>
    <div className="flex flex-col -mt-1">
      <span className={`text-2xl font-black leading-none tracking-tight ${light ? 'text-white' : 'text-gray-800'}`}>
        DICREP
      </span>
      <span className={`text-[8px] font-medium leading-tight uppercase tracking-tighter ${light ? 'text-blue-100' : 'text-gray-500'}`}>
        Crédito Prendario y Remates
      </span>
    </div>
  </div>
);

const Navbar: React.FC<NavbarProps> = ({ session, setRole, onNavigate }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  const unreadCount = session.notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleChange = (role: UserRole) => {
    setRole(role);
    setIsProfileMenuOpen(false);
  };

  return (
    <nav className="bg-white text-gray-800 shadow-md border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <DicrepLogo />
            <div className="h-10 w-px bg-gray-200 mx-2 hidden sm:block"></div>
            <div className="hidden sm:block">
              <p className="text-[10px] font-black text-[#003399] uppercase tracking-widest leading-none">Economía</p>
              <p className="text-[10px] font-black text-[#003399] uppercase tracking-widest leading-none mt-1">Circular</p>
            </div>
          </div>

          <div className="hidden md:flex space-x-8 items-center">
            <button onClick={() => onNavigate('home')} className="text-gray-600 hover:text-[#003399] transition text-sm font-bold uppercase tracking-wider">Inicio</button>
            <button onClick={() => onNavigate('showcase')} className="text-gray-600 hover:text-[#003399] transition text-sm font-bold uppercase tracking-wider">Vitrina</button>
            <button onClick={() => onNavigate('calendar')} className="text-gray-600 hover:text-[#003399] transition text-sm font-bold uppercase tracking-wider">Calendario</button>
            {session.role === UserRole.PARTICIPANT && (
              <button onClick={() => onNavigate('dashboard')} className="text-gray-600 hover:text-[#003399] transition text-sm font-bold uppercase tracking-wider">Mi Panel</button>
            )}
            {session.role === UserRole.ADMIN && (
              <button onClick={() => onNavigate('admin')} className="text-gray-600 hover:text-[#003399] transition text-sm font-bold uppercase tracking-wider">Gestión</button>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-xl transition relative"
              >
                <i className="fas fa-bell"></i>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#ef3340] text-[9px] font-black px-1.5 py-0.5 text-white rounded-full ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl py-2 z-50 border border-gray-100 text-gray-800 animate-slideDown">
                  <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <span className="font-black text-xs uppercase tracking-widest text-gray-400">Notificaciones</span>
                    <button className="text-[10px] text-blue-600 font-bold hover:underline">Marcar leídas</button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {session.notifications.length > 0 ? session.notifications.map(n => (
                      <div key={n.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition cursor-pointer ${!n.read ? 'bg-blue-50/20' : ''}`}>
                        <p className="text-xs font-black text-gray-900">{n.title}</p>
                        <p className="text-[10px] text-gray-500 mt-1">{n.message}</p>
                      </div>
                    )) : (
                      <div className="px-4 py-12 text-center text-gray-300 text-xs font-medium">No hay novedades</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Switcher */}
            <div className="relative" ref={profileMenuRef}>
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="bg-[#003399] hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl text-xs flex items-center space-x-3 transition shadow-lg shadow-blue-900/10 font-black uppercase tracking-widest"
              >
                <i className="fas fa-user-circle text-blue-200"></i>
                <span>{session.role}</span>
                <i className={`fas fa-chevron-down text-[10px] transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`}></i>
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white text-gray-800 rounded-2xl shadow-2xl py-3 z-[100] border border-gray-100 overflow-hidden animate-fadeIn">
                  <p className="px-5 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1">Simulación de Perfiles</p>
                  {Object.values(UserRole).map(role => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`block px-5 py-3 text-xs w-full text-left transition font-bold ${
                        session.role === role ? 'bg-blue-50 text-[#003399]' : 'hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      {role === UserRole.PUBLIC ? 'Ver como Público' : `Acceso ${role}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
