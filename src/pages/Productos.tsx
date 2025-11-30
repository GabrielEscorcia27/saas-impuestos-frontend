import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Plus, ArrowLeft, Store, X, Tag, Trash2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

export default function Productos() {
  const { id: tiendaId } = useParams();
  const navigate = useNavigate();
  
  const [productos, setProductos] = useState<any[]>([]);
  const [impuestosGlobales, setImpuestosGlobales] = useState<any[]>([]);
  const [nombreTienda, setNombreTienda] = useState('');
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isTaxOpen, setIsTaxOpen] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [impuestosAsignados, setImpuestosAsignados] = useState<any[]>([]);

  const { register: registerProd, handleSubmit: submitProd, reset: resetProd, formState: { isSubmitting: loadingProd } } = useForm();
  const { register: registerTax, handleSubmit: submitTax, reset: resetTax, formState: { isSubmitting: loadingTax } } = useForm();

  useEffect(() => {
    if (tiendaId) {
      fetchDatosTienda();
      fetchImpuestosGlobales();
    }
  }, [tiendaId]);

  const fetchDatosTienda = async () => {
    try {
      const resTienda = await api.get(`/tiendas/${tiendaId}`);
      const tiendaData = resTienda.data.data || resTienda.data;
      setNombreTienda(tiendaData.attributes?.nombre || tiendaData.nombre || 'Tienda');

      const resProductos = await api.get(`/productos`, {
        params: { 'filters[tienda][id]': tiendaId }
      });
      const listaRaw = resProductos.data.data || resProductos.data || [];
      setProductos(Array.isArray(listaRaw) ? listaRaw : []);
    } catch (error) {
      console.error(error);
      toast.error('Error al cargar datos');
    }
  };

  const fetchImpuestosGlobales = async () => {
    try {
      const res = await api.get('/impuestos');
      const lista = res.data.data || res.data || [];
      setImpuestosGlobales(Array.isArray(lista) ? lista : []);
    } catch (error) {
      console.error("Error impuestos:", error);
    }
  };

  const fetchImpuestosDeProducto = async (productoId: number) => {
    try {
      const res = await api.get('/producto-impuestos', {
        params: {
          'filters[producto][id]': productoId,
          'populate': 'impuesto'
        }
      });
      const lista = res.data.data || res.data || [];
      setImpuestosAsignados(Array.isArray(lista) ? lista : []);
    } catch (error) {
      toast.error('Error al cargar impuestos');
    }
  };

  const handleCreateProducto = async (data: any) => {
    try {
      await api.post('/productos', {
        data: {
          nombre: data.nombre,
          // Agregamos la descripción aquí
          descripcion: data.descripcion,
          precio_base: Number(data.precio_base),
          tienda: tiendaId
        }
      });
      toast.success('Producto creado');
      setIsCreateOpen(false);
      resetProd();
      fetchDatosTienda();
    } catch (error) {
      toast.error('Error al crear producto');
    }
  };

  const handleOpenTaxModal = (producto: any) => {
    setSelectedProduct(producto);
    fetchImpuestosDeProducto(producto.id);
    setIsTaxOpen(true);
  };

  const handleAssignTax = async (data: any) => {
    try {
      // 1. Convertir a números
      const payload = {
        producto: selectedProduct.id,
        impuesto: Number(data.impuesto_id),
        porcentaje_aplicado: Number(data.porcentaje)
      };

      console.log("ENVIANDO A STRAPI:", payload);
      if (!payload.impuesto || !payload.porcentaje_aplicado) {
        toast.error('Por favor completa todos los campos');
        return;
      }

      await api.post('/producto-impuestos', { data: payload });
      
      toast.success('Impuesto asignado correctamente');
      resetTax();
      fetchImpuestosDeProducto(selectedProduct.id);
    } catch (error: any) {
      console.error("Error backend:", error.response?.data);
      const mensaje = error.response?.data?.error?.message || 'Error al asignar impuesto';
      toast.error(mensaje);
    }
  };

  const handleDeleteTax = async (relacionId: number) => {
    if(!confirm("¿Quitar impuesto?")) return;
    try {
      await api.delete(`/producto-impuestos/${relacionId}`);
      toast.success('Eliminado');
      fetchImpuestosDeProducto(selectedProduct.id);
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(`/tienda/${tiendaId}`)} className="text-gray-500 hover:text-blue-600">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Store className="text-blue-600 w-5 h-5" />
            {nombreTienda} <span className="text-gray-400 font-light">/ Productos</span>
          </h1>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Catálogo</h2>
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nuevo Producto
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productos.map((prod) => {
            const datos = prod.attributes || prod;
            return (
              <div key={prod.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-purple-100 p-3 rounded-lg">
                    <Package className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="font-bold text-lg text-gray-700">
                    C$ {datos.precio_base}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-1">{datos.nombre}</h3>
                
                {/* Nueva Sección: Descripción */}
                <div className="mb-4">
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {datos.descripcion || 'Sin descripción disponible.'}
                  </p>
                </div>
                
                <div className="mt-auto pt-4 border-t border-gray-100 flex gap-2">
                  <button 
                    onClick={() => handleOpenTaxModal(prod)}
                    className="flex-1 py-2 bg-gray-50 text-blue-600 text-sm font-medium rounded hover:bg-blue-100 flex items-center justify-center gap-2"
                  >
                    <Tag className="w-4 h-4" />
                    Impuestos
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* --- MODAL CREAR PRODUCTO (Actualizado con Descripción) --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Nuevo Producto</h3>
              <button onClick={() => setIsCreateOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={submitProd(handleCreateProducto)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input {...registerProd('nombre', { required: true })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ej. Zapatos Nike" />
              </div>
              
              {/* Campo Nuevo: Descripción */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  {...registerProd('descripcion')} 
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                  placeholder="Detalles del producto..." 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio Base</label>
                <input {...registerProd('precio_base', { required: true })} type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0.00" />
              </div>
              <button disabled={loadingProd} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                {loadingProd ? 'Guardando...' : 'Crear Producto'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL IMPUESTOS (Igual que antes) --- */}
      {isTaxOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="font-bold text-lg text-gray-800">Impuestos</h3>
                <p className="text-xs text-gray-500">Producto: {selectedProduct.attributes?.nombre || selectedProduct.nombre}</p>
              </div>
              <button onClick={() => setIsTaxOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form onSubmit={submitTax(handleAssignTax)} className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-6">
                <h4 className="text-sm font-bold text-blue-800 mb-3">Agregar Impuesto</h4>
                <div className="flex gap-3">
                  <select {...registerTax('impuesto_id', { required: true })} className="flex-1 px-3 py-2 border rounded-lg text-sm bg-white">
                    <option value="">Tipo...</option>
                    {impuestosGlobales.map((imp: any) => {
                      const datosImp = imp.attributes || imp;
                      return <option key={imp.id} value={imp.id}>{datosImp.nombre}</option>
                    })}
                  </select>
                  <input {...registerTax('porcentaje', { required: true })} type="number" step="0.01" placeholder="%" className="w-20 px-3 py-2 border rounded-lg text-sm" />
                  <button disabled={loadingTax} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">+</button>
                </div>
              </form>

              <div className="space-y-3">
                {impuestosAsignados.length === 0 ? (
                  <p className="text-sm text-gray-400 italic text-center">Sin impuestos asignados.</p>
                ) : (
                  impuestosAsignados.map((relacion: any) => {
                    const datosRel = relacion.attributes || relacion;
                    const objetoImpuesto = datosRel.impuesto?.data || datosRel.impuesto;
                    const atributosImpuesto = objetoImpuesto?.attributes || objetoImpuesto;
                    const nombreImpuesto = atributosImpuesto?.nombre || '?';
                    
                    return (
                      <div key={relacion.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div>
                          <span className="font-bold text-gray-800">{nombreImpuesto}</span>
                          <span className="ml-2 text-sm text-gray-500 bg-white px-2 py-0.5 rounded border">{datosRel.porcentaje_aplicado}%</span>
                        </div>
                        <button onClick={() => handleDeleteTax(relacion.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}