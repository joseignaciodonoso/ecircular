
import React, { useState } from 'react';

interface RegistrationScreenProps {
  onRegister: (amount: number, bank: string, voucher: string) => void;
  onCancel: () => void;
}

const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ onRegister, onCancel }) => {
  const [step, setStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [fileSelected, setFileSelected] = useState(false);
  
  const [formData, setFormData] = useState({
    rut: '12.345.678-9',
    region: 'Metropolitana de Santiago',
    comuna: 'Santiago Centro',
    address: 'Av. Matucana 123',
    email: 'john.doe@example.com',
    phone: '+56 9 1234 5678',
    // Datos de la garantía
    amount: 250000,
    bank: 'Banco Estado',
    voucherId: ''
  });

  const handleFinish = () => {
    if (!formData.voucherId) {
      alert("Por favor, ingrese el número de comprobante/voucher.");
      return;
    }
    if (!fileSelected) {
      alert("Debe adjuntar el comprobante de transferencia.");
      return;
    }
    onRegister(formData.amount, formData.bank, formData.voucherId);
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setFileSelected(true);
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 animate-fadeIn">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden">
        {/* Header con Progreso */}
        <div className="bg-[#003399] p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-black mb-2 tracking-tight">Habilitación de Postor</h2>
            <p className="text-blue-100 text-sm opacity-80 font-medium">Complete sus datos y declare su garantía para participar.</p>
            
            <div className="flex items-center mt-10 space-x-6">
               <div className={`flex items-center space-x-3 transition-opacity ${step === 1 ? 'opacity-100' : 'opacity-40'}`}>
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border-2 ${step === 1 ? 'bg-white text-blue-700 border-white' : 'border-white/30 text-white'}`}>1</span>
                  <span className="text-[10px] font-black uppercase tracking-widest">Datos Personales</span>
               </div>
               <div className="h-px w-12 bg-white/20"></div>
               <div className={`flex items-center space-x-3 transition-opacity ${step === 2 ? 'opacity-100' : 'opacity-40'}`}>
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border-2 ${step === 2 ? 'bg-white text-blue-700 border-white' : 'border-white/30 text-white'}`}>2</span>
                  <span className="text-[10px] font-black uppercase tracking-widest">Garantía Bancaria</span>
               </div>
            </div>
          </div>
          <i className="fas fa-id-card absolute -right-10 -bottom-10 text-[12rem] text-white/5"></i>
        </div>

        <div className="p-10">
          {step === 1 ? (
            <div className="space-y-8 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">RUT (Validado ClaveÚnica)</label>
                  <input type="text" value={formData.rut} readOnly className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-black text-gray-500 cursor-not-allowed" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Correo Electrónico</label>
                  <input 
                    type="email" 
                    value={formData.email} 
                    className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition" 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                   <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Región de Residencia</label>
                   <select className="w-full border border-gray-200 p-4 rounded-2xl text-sm font-bold outline-none">
                      <option>Metropolitana de Santiago</option>
                      <option>Valparaíso</option>
                      <option>Biobío</option>
                   </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Dirección Particular</label>
                  <input 
                    type="text" 
                    value={formData.address}
                    className="w-full border border-gray-200 p-4 rounded-2xl text-sm font-bold outline-none" 
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>

              <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex items-start space-x-4">
                 <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-shield-alt"></i>
                 </div>
                 <p className="text-xs text-blue-800 leading-relaxed font-medium">
                   Sus datos han sido precargados desde su perfil de ClaveÚnica para asegurar la validez del proceso de remate fiscal según la normativa DICREP.
                 </p>
              </div>

              <div className="flex justify-between items-center pt-10 border-t border-gray-50">
                <button onClick={onCancel} className="text-gray-400 font-black text-[10px] uppercase tracking-widest hover:text-gray-600 transition">Cancelar Proceso</button>
                <button onClick={() => setStep(2)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-900/10 hover:bg-blue-800 transition">Siguiente Paso</button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-fadeIn">
               <div className="text-center bg-gray-50 p-10 rounded-[2.5rem] border border-gray-100 border-dashed">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Monto de la Garantía</p>
                  <div className="relative inline-block">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-black text-blue-300">$</span>
                    <input 
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: parseInt(e.target.value)})}
                      className="bg-transparent border-none text-6xl font-black text-blue-600 focus:ring-0 text-center w-full max-w-[300px] pl-8 tabular-nums"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">Este saldo quedará a su favor para realizar pujas</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Banco de Origen</label>
                    <select 
                      value={formData.bank}
                      onChange={(e) => setFormData({...formData, bank: e.target.value})}
                      className="w-full border border-gray-200 p-4 rounded-2xl text-sm font-bold outline-none"
                    >
                      <option>Banco Estado</option>
                      <option>Banco de Chile</option>
                      <option>Santander</option>
                      <option>BCI</option>
                      <option>Scotiabank</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">N° de Transacción / Voucher</label>
                    <input 
                      type="text" 
                      placeholder="Ej: 99882233"
                      value={formData.voucherId}
                      onChange={(e) => setFormData({...formData, voucherId: e.target.value})}
                      className="w-full border border-gray-200 p-4 rounded-2xl text-sm font-bold outline-none" 
                    />
                  </div>
               </div>

               {/* Área de Carga Mejorada */}
               <div 
                onClick={simulateUpload}
                className={`border-4 border-dashed rounded-[2.5rem] p-12 text-center transition-all cursor-pointer group ${
                  fileSelected 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                  : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-blue-400 hover:bg-blue-50/30'
                }`}
               >
                  {isUploading ? (
                    <div className="animate-pulse">
                      <i className="fas fa-circle-notch fa-spin text-4xl mb-4 text-blue-500"></i>
                      <p className="text-sm font-black uppercase tracking-widest">Procesando archivo...</p>
                    </div>
                  ) : fileSelected ? (
                    <div className="animate-fadeIn">
                      <i className="fas fa-check-circle text-4xl mb-4 text-emerald-500"></i>
                      <p className="text-sm font-black uppercase tracking-widest">Comprobante Cargado Correctamente</p>
                      <p className="text-[10px] mt-2 font-bold opacity-70">Haz clic para cambiar el archivo</p>
                    </div>
                  ) : (
                    <>
                      <i className="fas fa-cloud-upload-alt text-4xl mb-4 group-hover:scale-110 transition duration-300"></i>
                      <p className="text-sm font-black text-gray-700 uppercase tracking-widest">Adjuntar Comprobante de Pago</p>
                      <p className="text-[10px] text-gray-400 mt-2 font-bold">PDF, JPG o PNG (Máx 5MB)</p>
                    </>
                  )}
               </div>

               <div className="flex justify-between items-center pt-10 border-t border-gray-50">
                <button onClick={() => setStep(1)} className="text-gray-400 font-black text-[10px] uppercase tracking-widest hover:text-gray-600 transition">Volver</button>
                <button 
                  onClick={handleFinish} 
                  className="bg-emerald-600 text-white px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-900/10 hover:bg-emerald-700 transition flex items-center"
                >
                  Finalizar Declaración <i className="fas fa-check-circle ml-3"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegistrationScreen;
