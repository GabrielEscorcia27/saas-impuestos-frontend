import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Plus, ArrowLeft, Store, X, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';


export default function Sucursales() {
  const { id: tiendaId } = useParams();
  const navigate = useNavigate();
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [nombreTienda, setNombreTienda] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  useEffect(() => {
    if (tiendaId) {
      fetchDatos();
    }
  }, [tiendaId]);

  const fetchDatos = async () => {
    try {
      // 1. Obtener info de la tienda
      const resTienda = await api.get(`/tiendas/${tiendaId}`);
      console.log("Datos Tienda:", resTienda.data); // Debug en consola

      // LÓGICA CORREGIDA (DEFENSIVA):
      // Extraemos el objeto principal
      const tiendaData = resTienda.data.data || resTienda.data;
      // Intentamos leer 'attributes' o usamos el objeto directo si ya es plano
      const atributosTienda = tiendaData.attributes || tiendaData;
      
      // Asignamos el nombre de forma segura
      setNombreTienda(atributosTienda?.nombre || 'Tienda');

      // 2. Obtener sucursales
      const resSucursales = await api.get(`/sucursals`, {
        params: {
          'filters[tienda][id]': tiendaId
        }
      });
      console.log("Datos Sucursales:", resSucursales.data); // Debug en consola
      
      const listaRaw = resSucursales.data.data || resSucursales.data || [];
      const lista = Array.isArray(listaRaw) ? listaRaw : [];
      setSucursales(lista);

    } catch (error) {
      console.error("Error cargando sucursales:", error);
      toast.error('Error al cargar datos. Verifica que la tienda sea tuya.');
      // Opcional: navigate('/dashboard'); 
    }
  };

  const handleCreateSucursal = async (data: any) => {
    try {
      await api.post('/sucursals', {
        data: {
          nombre: data.nombre,
          direccion: data.direccion,
          tienda: tiendaId 
        }
      });

      toast.success('Sucursal creada');
      setIsModalOpen(false);
      reset();
      fetchDatos();
    } catch (error) {
      console.error(error);
      toast.error('Error al crear sucursal');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar Modificado */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center"> {/* justify-between */}
          
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="text-gray-500 hover:text-blue-600 transition">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Store className="text-blue-600 w-5 h-5" />
              {nombreTienda} <span className="text-gray-400 font-light">/ Sucursales</span>
            </h1>
          </div>

          {/* Botón para ir a Productos */}
          <button 
            onClick={() => navigate(`/tienda/${tiendaId}/productos`)}
            className="flex items-center gap-2 text-gray-600 hover:text-purple-600 font-medium px-3 py-2 rounded-lg hover:bg-purple-50 transition"
          >
            <Package className="w-5 h-5" />
            Ir al Catálogo
          </button>

        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Listado de Sucursales</h2>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nueva Sucursal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sucursales.map((sucursal) => {
            // Lógica defensiva también para la lista
            const datos = sucursal.attributes || sucursal;
            
            return (
              <div key={sucursal.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <MapPin className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    ID: {sucursal.id}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {datos?.nombre || 'Sin Nombre'}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  {datos?.direccion || 'Sin dirección registrada'}
                </p>

                <div className="flex gap-2">
                  <button className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                    Inventario
                  </button>
                  <button className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                    Ventas
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {sucursales.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">Esta tienda aún no tiene sucursales.</p>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Nueva Sucursal</h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit(handleCreateSucursal)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input {...register('nombre', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ej. Centro" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                <input {...register('direccion')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ej. Calle Principal #123" />
              </div>
              <button disabled={isSubmitting} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                {isSubmitting ? 'Guardando...' : 'Crear Sucursal'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}