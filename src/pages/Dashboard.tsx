import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { Building2, LogOut, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

export default function Dashboard() {
  const [tiendas, setTiendas] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false); 
  const navigate = useNavigate();
  
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { username: 'Usuario' };

  useEffect(() => {
    fetchTiendas();
  }, []);

  const fetchTiendas = async () => {
    try {
      const res = await api.get('/tiendas');
      // Lógica robusta de datos
      const listado = Array.isArray(res.data.data) ? res.data.data : 
                      (Array.isArray(res.data) ? res.data : []);
      setTiendas(listado);
    } catch (error) {
      console.error("Error al cargar:", error);
      // No redirigimos agresivamente para evitar bucles si hay error de conexión
    }
  };

  const handleCreateStore = async (data: any) => {
    try {
      // 1. Envio de los datos al Backend
      await api.post('/tiendas', {
        data: {
          nombre: data.nombre,
          ruc: data.ruc
        }
      });

      // 2. Éxito
      toast.success('¡Tienda creada exitosamente!');
      setIsModalOpen(false); // Cerramos modal
      reset(); // Limpiamos formulario
      fetchTiendas(); // Recargamos la lista

    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.error?.message || 'Error al crear la tienda';
      toast.error(msg);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* --- Navbar --- */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Building2 className="text-blue-600" />
            Panel de Control
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">
              Hola, <strong>{user.username}</strong>
            </span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-600" title="Salir">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* --- Contenido Principal --- */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Mis Tiendas</h2>
          
          {/* Botón para abrir modal */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nueva Tienda
          </button>
        </div>

        {/* Grid de Tiendas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiendas.map((tienda) => {
            const datos = tienda.attributes || tienda;
            return (
              <div key={tienda.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    ID: {tienda.id}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {datos?.nombre || 'Sin Nombre'}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  RUC: {datos?.ruc || 'N/A'}
                </p>

                <button 
                  className="w-full py-2 px-4 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition text-sm font-medium"
                  onClick={() => navigate(`/tienda/${tienda.id}`)}
                >
                  Gestionar Sucursales
                </button>
              </div>
            );
          })}
        </div>

        {tiendas.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">Aún no tienes tiendas registradas.</p>
          </div>
        )}
      </main>

      {/* --- MODAL DE CREACIÓN --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Cabecera del Modal */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Registrar Nueva Tienda</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit(handleCreateStore)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Comercial</label>
                <input 
                  {...register('nombre', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ej. Tienda Los Angeles"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número RUC</label>
                <input 
                  {...register('ruc', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ej. J031000000001"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {isSubmitting ? 'Guardando...' : 'Crear Tienda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}