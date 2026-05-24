import React, { useState, useEffect, useMemo } from 'react';
import { 
  Phone, Edit2, Save, Plus, Trash2, Lock, LockOpen, Info, 
  ChefHat, Search, ShoppingCart, Send, RefreshCw, X, Check,
  AlertTriangle, ArrowRight
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, writeBatch, getDoc } from 'firebase/firestore';

// --- CONFIGURACIÓN DE FIREBASE ---
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'punto-sabor-app';

// Todos los productos extraídos del PDF del cliente
const initialProducts = [
  { id: '1', description: 'BAÑO BLANCO X 5 KGS.', unit: 'UNI', price: '34.580,00' },
  { id: '2', description: 'BAÑO BLANCO X 5 X1 KGS BOTONES', unit: 'UNI', price: '40.690,00' },
  { id: '3', description: 'BAÑO BLANCO X 5 KG. BOTONES GRANEL', unit: 'UNI', price: '34.580,00' },
  { id: '4', description: 'BAÑO MARRON X 5 KGS.', unit: 'UNI', price: '34.580,00' },
  { id: '5', description: 'BAÑO MARRON X 5 X1 KGS. BOTONES', unit: 'UNI', price: '40.690,00' },
  { id: '6', description: 'BAÑO MARRON X 5 KG. BOTONES GRANEL', unit: 'UNI', price: '34.580,00' },
  { id: '7', description: 'CASCARA NARANJA ESC. X 10 KG.', unit: 'UNI', price: '49.660,00' },
  { id: '8', description: 'CEREZAS AL MARRASCHINO X 3.100 KG.', unit: 'UNI', price: '33.540,00' },
  { id: '9', description: 'CEREZAS AL MARRASCHINO CON CABO X 3.100 KG.', unit: 'UNI', price: '0,00' },
  { id: '10', description: 'CREMA PASTEL. (CAL.) X 5 KG.', unit: 'UNI', price: '0,00' },
  { id: '11', description: 'CREMA PASTEL. (FRIO) X 3 KG.', unit: 'UNI', price: '0,00' },
  { id: '12', description: 'DULCE DE MEMBRILLO X 5 KG.', unit: 'UNI', price: '16.770,00' },
  { id: '13', description: 'DULCE DE BATATA X 5 KG.', unit: 'UNI', price: '11.960,00' },
  { id: '14', description: 'FRUTA ESC. ESPECIAL X 10 KG.', unit: 'UNI', price: '44.330,00' },
  { id: '15', description: 'FRUTA ESCURRIDA X 10 KG', unit: 'UNI', price: '37.180,00' },
  { id: '16', description: 'GUINDELAS AMARILLAS X 5 KG.', unit: 'UNI', price: '21.450,00' },
  { id: '17', description: 'GUINDELAS MULTI. X 4 KG.', unit: 'UNI', price: '21.450,00' },
  { id: '18', description: 'GUINDELAS ROJAS MINI X 5 KG.', unit: 'UNI', price: '23.270,00' },
  { id: '19', description: 'GUINDELAS ROJAS X 5 KG.', unit: 'UNI', price: '21.450,00' },
  { id: '20', description: 'GUINDELAS ROJAS X 5 X1 KG.', unit: 'UNI', price: '16.770,00' },
  { id: '21', description: 'GUINDELAS VERDES X 5 KG.', unit: 'UNI', price: '21.450,00' },
  { id: '22', description: 'GUINDELAS VERDES X 5 X1 KG.', unit: 'UNI', price: '16.770,00' },
  { id: '23', description: 'HIGOS EN ALMIBAR X 3.100 KG.', unit: 'UNI', price: '25.220,00' },
  { id: '24', description: 'MAMON EN ALMIBAR X 3.100 KG.', unit: 'UNI', price: '0,00' },
  { id: '25', description: 'ZAPALLO EN ALMIBAR X 3.100 KG.', unit: 'UNI', price: '0,00' },
  { id: '26', description: 'MANI EN GRANA X 5 KG.', unit: 'UNI', price: '0,00' },
  { id: '27', description: 'MANI FILETEADO X 5 KG.', unit: 'UNI', price: '0,00' },
  { id: '28', description: 'MERM.DE DURAZNO POTE X 10 KG.', unit: 'UNI', price: '28.080,00' },
  { id: '29', description: 'MERM.DE FRUTILLA POTE X 10 KG.', unit: 'UNI', price: '28.080,00' },
  { id: '30', description: 'MERM.DE MANZANA POTE X 10 KG.', unit: 'UNI', price: '28.080,00' },
  { id: '31', description: 'MERM.DE BATATA POTE X 10 KG', unit: 'UNI', price: '26.520,00' },
  { id: '32', description: 'MERM.DE MEMBRILLO POTE X 10 KG', unit: 'UNI', price: '23.530,00' },
  { id: '33', description: 'MERM.DE MEMBRILLO PEPITERO CAJA X 10 KG', unit: 'UNI', price: '26.130,00' },
  { id: '34', description: 'POLVO P/HORNEAR COM. X 1 KG.', unit: 'UNI', price: '33.800,00' },
  { id: '35', description: 'POLVO P/HORNEAR COM. X 5 KG.', unit: 'UNI', price: '22.100,00' },
  { id: '36', description: 'POLVO P/HORNEAR ESP. X 1 KG.', unit: 'UNI', price: '51.870,00' },
  { id: '37', description: 'POLVO P/HORNEAR ESP. X 5 KG.', unit: 'UNI', price: '24.960,00' },
  { id: '38', description: 'PULPA P/BRILLO BALDE X 10 KG.', unit: 'UNI', price: '20.020,00' },
  { id: '39', description: 'SALSA PARA PREPIZZA X 10 KG.', unit: 'UNI', price: '0,00' },
  { id: '40', description: 'SORBATO DE POTASIO X 1 LT.', unit: 'UNI', price: '11.960,00' }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [phoneNumber, setPhoneNumber] = useState('+5491123456789'); // Teléfono por defecto
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  
  // Filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estado del Carrito/Orden de Pedido
  const [orderQuantities, setOrderQuantities] = useState({});

  // Estados de edición temporales
  const [editedProducts, setEditedProducts] = useState([]);
  const [editedPhone, setEditedPhone] = useState('');

  // Modales personalizados
  const [modalType, setModalType] = useState(null); // 'success' | 'confirm_delete' | 'error'
  const [activeDeleteId, setActiveDeleteId] = useState(null);
  const [modalMessage, setModalMessage] = useState('');

  // 1. Inicializar Autenticación de Firebase (Regla 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Error de autenticación:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Cargar Datos de Firestore (Regla 1 & 2)
  useEffect(() => {
    if (!user) return;

    // Rutas estrictas exigidas por la Regla 1 de Firestore
    const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'contact');

    // Carga inicial del teléfono configurado
    getDoc(settingsRef).then((docSnap) => {
      if (docSnap.exists()) {
        const phoneData = docSnap.data().phone;
        setPhoneNumber(phoneData);
        setEditedPhone(phoneData);
      } else {
        // Inicializa si no existe
        setDoc(settingsRef, { phone: '+54 9 11 1234-5678' });
      }
    }).catch(err => console.log("Configuración inicial omitida o por defecto:", err));

    // Escucha en tiempo real de productos
    const unsubscribeProducts = onSnapshot(productsRef, (snapshot) => {
      if (snapshot.empty) {
        // Si no hay productos en la base, cargamos los 40 del PDF original
        seedDatabase();
      } else {
        const loadedProducts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Ordenar alfabéticamente por descripción
        loadedProducts.sort((a, b) => a.description.localeCompare(b.description));
        setProducts(loadedProducts);
        setEditedProducts(loadedProducts);
        setLoading(false);
      }
    }, (error) => {
      console.error("Error de Firestore (onSnapshot):", error);
      // Fallback local en caso de error de conexión o permisos
      setProducts(initialProducts);
      setEditedProducts(initialProducts);
      setLoading(false);
    });

    return () => unsubscribeProducts();
  }, [user]);

  // Cargar base de datos por lote (Batch)
  const seedDatabase = async () => {
    try {
      const batch = writeBatch(db);
      initialProducts.forEach((prod) => {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'products', prod.id);
        batch.set(docRef, {
          description: prod.description,
          unit: prod.unit,
          price: prod.price
        });
      });
      await batch.commit();
    } catch (e) {
      console.error("Error al poblar productos iniciales:", e);
      setProducts(initialProducts);
      setEditedProducts(initialProducts);
      setLoading(false);
    }
  };

  // --- FILTRO DE BÚSQUEDA ---
  const filteredProducts = useMemo(() => {
    return (isEditMode ? editedProducts : products).filter(product => 
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, editedProducts, searchTerm, isEditMode]);

  // --- CONTROL DE CANTIDADES DE PEDIDO ---
  const updateQuantity = (id, change) => {
    setOrderQuantities(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + change);
      if (next === 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const clearOrder = () => {
    setOrderQuantities({});
  };

  // Calcular totales del pedido interactivo
  const orderSummary = useMemo(() => {
    let total = 0;
    const items = [];
    
    Object.entries(orderQuantities).forEach(([id, qty]) => {
      const prod = products.find(p => p.id === id);
      if (prod) {
        // Convertir formato "34.580,00" a número real de JS
        const cleanPrice = parseFloat(prod.price.replace(/\./g, '').replace(',', '.')) || 0;
        const subtotal = cleanPrice * qty;
        total += subtotal;
        items.push({
          description: prod.description,
          price: prod.price,
          qty,
          subtotal
        });
      }
    });

    return {
      total: total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      items
    };
  }, [orderQuantities, products]);

  // Generar link y mensaje de WhatsApp para el pedido
  const sendWhatsAppOrder = () => {
    if (orderSummary.items.length === 0) return;

    let text = `*Punto Sabor - Pedido de Productos*\n`;
    text += `Hola! Quiero realizar un pedido de los siguientes productos:\n\n`;
    
    orderSummary.items.forEach(item => {
      text += `• *${item.qty}x* ${item.description} - $${item.price} c/u\n`;
    });
    
    text += `\n*Total Estimado:* $${orderSummary.total}\n`;
    text += `_Precios no incluyen IVA y quedan sujetos a confirmación._`;

    const encodedText = encodeURIComponent(text);
    // Limpiar número telefónico de caracteres no numéricos
    const cleanNum = phoneNumber.replace(/[^0-9]/g, '');
    
    window.open(`https://wa.me/${cleanNum || '5491123456789'}?text=${encodedText}`, '_blank');
  };

  // --- MANEJADORES DE MODO EDICIÓN ---
  const handleProductChange = (id, field, value) => {
    setEditedProducts(prev => 
      prev.map(p => p.id === id ? { ...p, [field]: value } : p)
    );
  };

  const handleAddProduct = () => {
    const newId = `prod_${Date.now()}`;
    setEditedProducts([
      { id: newId, description: 'NUEVO PRODUCTO X ... KG.', unit: 'UNI', price: '0,00', isNew: true },
      ...editedProducts
    ]);
  };

  const requestDeleteProduct = (id) => {
    setActiveDeleteId(id);
    setModalType('confirm_delete');
  };

  const confirmDeleteProduct = async () => {
    if (!activeDeleteId) return;

    const prod = editedProducts.find(p => p.id === activeDeleteId);
    if (prod && prod.isNew) {
      setEditedProducts(prev => prev.filter(p => p.id !== activeDeleteId));
      setModalType(null);
      setActiveDeleteId(null);
      return;
    }

    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', activeDeleteId));
      setEditedProducts(prev => prev.filter(p => p.id !== activeDeleteId));
      setModalType(null);
      setActiveDeleteId(null);
      
      // Mostrar feedback de éxito
      setModalMessage("El producto fue eliminado correctamente.");
      setModalType('success');
    } catch (error) {
      console.error("Error al eliminar de Firestore:", error);
      setModalMessage("No se pudo eliminar el producto de la base de datos.");
      setModalType('error');
    }
  };

  const saveChanges = async () => {
    setLoading(true);
    try {
      const batch = writeBatch(db);
      
      // Guardar cambios de cada producto
      editedProducts.forEach(prod => {
        const { isNew, ...dataToSave } = prod;
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'products', prod.id);
        batch.set(docRef, dataToSave);
      });

      // Guardar cambios del teléfono
      const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'contact');
      batch.set(settingsRef, { phone: editedPhone });

      await batch.commit();
      setPhoneNumber(editedPhone);
      setIsEditMode(false);
      
      // Feedback visual exitoso
      setModalMessage("¡Todos los precios y cambios fueron guardados exitosamente!");
      setModalType('success');
    } catch (error) {
      console.error("Error guardando cambios:", error);
      setModalMessage("Ocurrió un error al intentar guardar en la nube. Revisa tu conexión.");
      setModalType('error');
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditedProducts([...products]);
    setEditedPhone(phoneNumber);
    setIsEditMode(false);
  };

  // Pantalla de carga limpia
  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center gap-4">
        <ChefHat className="text-[#D97743] animate-bounce" size={48} />
        <div className="text-[#8B4513] text-xl font-serif tracking-wide">
          Cargando Catálogo de Punto Sabor...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#4A2C2A] font-sans pb-24 selection:bg-[#D97743] selection:text-white">
      
      {/* HEADER DE CONTACTO */}
      <div className="bg-[#4A2C2A] text-[#F5F0E6] py-2 px-4 text-xs sm:text-sm text-center font-medium flex items-center justify-center gap-2">
        <span>🇦🇷 Distribuidores Mayoristas de Materias Primas y Dulcería</span>
        <span className="hidden sm:inline">|</span>
        <span className="flex items-center gap-1 font-semibold text-[#FFB085]">
          <Phone size={14} /> WhatsApp: {phoneNumber}
        </span>
      </div>

      {/* HEADER PRINCIPAL */}
      <header className="bg-white shadow-sm border-b-4 border-[#D97743] sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Logo de la empresa en miniatura */}
            <div className="w-12 h-12 bg-[#FDFBF7] rounded-full border-2 border-[#8B4513] flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
              {!imgError ? (
                <img 
                  src="WhatsApp Image 2026-05-23 at 8.52.55 PM.jpg" 
                  alt="Logo Punto Sabor" 
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <ChefHat size={24} className="text-[#D97743]" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#4A2C2A] tracking-tight leading-none" style={{ fontFamily: 'Georgia, serif' }}>
                PUNTO <span className="text-[#D97743]">SABOR.</span>
              </h1>
              <p className="text-xs italic text-[#8B4513] mt-1">sabores que pintan tu paladar</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Buscador Integrado */}
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                placeholder="Buscar producto..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#F5F0E6] text-[#4A2C2A] placeholder-[#8B4513]/60 pl-9 pr-4 py-2 rounded-full border border-[#E8DCC4] text-sm focus:outline-none focus:border-[#D97743] focus:bg-white transition-all"
              />
              <Search size={16} className="absolute left-3 top-2.5 text-[#8B4513]/70" />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-3 top-2.5 text-xs text-[#8B4513] hover:text-[#D97743] font-bold"
                >
                  X
                </button>
              )}
            </div>

            {/* Administrador de Teléfono en Header */}
            {isEditMode && (
              <div className="flex items-center gap-1 bg-[#FFF5F0] p-1.5 rounded-lg border border-[#FFB085] shrink-0">
                <span className="text-xs font-semibold text-[#D97743] mr-1">Cel:</span>
                <input 
                  type="text" 
                  value={editedPhone}
                  onChange={(e) => setEditedPhone(e.target.value)}
                  className="bg-white border border-[#D97743] rounded px-2 py-1 text-xs outline-none w-32"
                  placeholder="Ej: +54911..."
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* BARRA SUPERIOR DE MODO EDICIÓN */}
      {isEditMode && (
        <div className="bg-[#D97743] text-white py-3 px-4 sticky top-[72px] z-30 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Edit2 size={18} className="animate-pulse" />
            <span className="font-bold text-sm sm:text-base">
              Modo Edición Activado (Modifica precios, unidades y descripciones)
            </span>
          </div>
          <div className="flex gap-2 shrink-0">
            <button 
              onClick={cancelEdit} 
              className="px-4 py-1.5 bg-white text-[#D97743] rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors shadow-sm"
            >
              Cancelar
            </button>
            <button 
              onClick={saveChanges} 
              className="px-4 py-1.5 bg-[#4A2C2A] text-white rounded-lg text-sm font-bold hover:bg-[#321c1c] transition-all flex items-center gap-1.5 shadow-md"
            >
              <Save size={16} /> Guardar Cambios
            </button>
          </div>
        </div>
      )}

      {/* HERO SECTION / LOGO ORIGINAL DE WHATSAPP */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FDFBF7] to-[#F5F0E6] py-12 px-4 text-center border-b border-[#E8DCC4]">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          
          {/* LOGO ORIGINAL EN GRANDE */}
          <div className="relative group w-48 h-48 md:w-56 md:h-56 rounded-full border-4 border-[#8B4513] shadow-xl overflow-hidden bg-white mb-6 flex items-center justify-center transition-transform hover:scale-105">
            {!imgError ? (
              <img 
                src="WhatsApp Image 2026-05-23 at 8.52.55 PM.jpg" 
                alt="Logo Punto Sabor" 
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              /* Fallback Vectorial del Logo que se asemeja al original */
              <div className="w-full h-full bg-[#FAFAF5] flex flex-col items-center justify-center p-4">
                <div className="text-[10px] tracking-[0.2em] font-extrabold text-[#8B4513]/70 uppercase">PROVEEDORES</div>
                <ChefHat size={48} className="text-[#D97743] my-1" />
                <div className="font-serif font-black text-2xl text-[#4A2C2A]">PUNTO</div>
                <div className="font-serif font-black text-2xl text-[#D97743] -mt-1">SABOR</div>
                <div className="text-[10px] italic text-[#8B4513]/80 mt-1">sabores que pintan tu paladar</div>
                <div className="text-[9px] font-bold text-[#8B4513]/70 tracking-widest mt-2">ARGENTINA</div>
              </div>
            )}
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-[#8B4513] tracking-tight mb-3" style={{ fontFamily: 'Georgia, serif' }}>
            Lista de Precios Oficial
          </h2>
          <p className="text-sm md:text-base text-[#D97743] font-bold tracking-widest uppercase mb-4">
            Buenos Aires — Mayo 2026
          </p>
          <p className="text-sm md:text-base text-[#6B4E3D] max-w-2xl leading-relaxed">
            Emprendimiento familiar dedicado al abastecimiento de materias primas y delicias para panaderías, confiterías y repostería artesanal. Calidad y tradición garantizada.
          </p>
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL: LISTA DE PRODUCTOS */}
      <main className="max-w-5xl mx-auto px-4 mt-8">
        
        {/* BUSCADOR INFO ADICIONAL */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
          <p className="text-sm text-[#8B4513] font-medium">
            {searchTerm ? (
              <span>Mostrando <strong className="text-[#D97743]">{filteredProducts.length}</strong> de <strong className="text-[#D97743]">{isEditMode ? editedProducts.length : products.length}</strong> productos encontrados</span>
            ) : (
              <span>Catálogo completo de <strong className="text-[#D97743]">{products.length}</strong> productos</span>
            )}
          </p>

          {!isEditMode && (
            <span className="text-xs bg-[#E8DCC4] text-[#4A2C2A] px-3 py-1 rounded-full font-bold">
              Tip: Agrega cantidades para cotizar y enviar por WhatsApp 💬
            </span>
          )}
        </div>

        {/* TABLA DE PRODUCTOS */}
        <div className="bg-white rounded-2xl shadow-xl border border-[#E8DCC4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#8B4513] text-[#FDFBF7]">
                  <th className="p-4 font-bold text-xs sm:text-sm tracking-wider uppercase">Descripción del Producto</th>
                  <th className="p-4 font-bold text-xs sm:text-sm tracking-wider uppercase text-center w-20">Medida</th>
                  <th className="p-4 font-bold text-xs sm:text-sm tracking-wider uppercase text-right w-32">Precio ($)</th>
                  {!isEditMode ? (
                    <th className="p-4 font-bold text-xs sm:text-sm tracking-wider uppercase text-center w-36">Tu Pedido</th>
                  ) : (
                    <th className="p-4 font-bold text-xs sm:text-sm tracking-wider uppercase text-center w-20">Acción</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCC4]">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-[#8B4513]/70 font-medium">
                      No se encontraron productos que coincidan con tu búsqueda.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product, index) => {
                    const cleanPriceNum = parseFloat(product.price.replace(/\./g, '').replace(',', '.')) || 0;
                    const isConsult = cleanPriceNum === 0;

                    return (
                      <tr 
                        key={product.id} 
                        className={`hover:bg-[#FDFBF7] transition-colors ${
                          index % 2 === 0 ? 'bg-white' : 'bg-[#FAFAF5]'
                        } ${orderQuantities[product.id] ? 'bg-[#FFF9F5] border-l-4 border-l-[#D97743]' : ''}`}
                      >
                        
                        {/* DESCRIPCIÓN */}
                        <td className="p-4">
                          {isEditMode ? (
                            <input
                              type="text"
                              value={product.description}
                              onChange={(e) => handleProductChange(product.id, 'description', e.target.value.toUpperCase())}
                              className="w-full border-b border-gray-300 px-2 py-1 outline-none font-medium focus:border-[#D97743] bg-transparent text-[#4A2C2A]"
                            />
                          ) : (
                            <div className="font-semibold text-[#4A2C2A]">{product.description}</div>
                          )}
                        </td>

                        {/* UNIDAD MEDIDA */}
                        <td className="p-4 text-center">
                          {isEditMode ? (
                            <input
                              type="text"
                              value={product.unit}
                              onChange={(e) => handleProductChange(product.id, 'unit', e.target.value.toUpperCase())}
                              className="w-full text-center border-b border-gray-300 px-1 py-1 outline-none focus:border-[#D97743] bg-transparent text-[#8B4513] text-sm"
                            />
                          ) : (
                            <span className="text-xs font-bold text-[#8B4513] bg-[#F5F0E6] px-2.5 py-1 rounded-md border border-[#E8DCC4]">
                              {product.unit}
                            </span>
                          )}
                        </td>

                        {/* PRECIO */}
                        <td className="p-4 text-right">
                          {isEditMode ? (
                            <div className="flex items-center justify-end gap-1">
                              <span className="text-[#D97743] font-bold">$</span>
                              <input
                                type="text"
                                value={product.price}
                                onChange={(e) => handleProductChange(product.id, 'price', e.target.value)}
                                className="w-24 text-right border-b border-gray-300 px-1 py-1 outline-none font-bold focus:border-[#D97743] bg-transparent text-[#D97743]"
                              />
                            </div>
                          ) : (
                            <span className="font-extrabold text-[#D97743]">
                              {isConsult ? (
                                <span className="text-[#8B4513] text-xs font-semibold bg-[#E8DCC4]/40 px-2 py-0.5 rounded">
                                  Consultar
                                </span>
                              ) : (
                                `$ ${product.price}`
                              )}
                            </span>
                          )}
                        </td>

                        {/* COMPRA INTERACTIVA / ACCIONES DE EDICIÓN */}
                        {!isEditMode ? (
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-2">
                              {orderQuantities[product.id] ? (
                                <>
                                  <button 
                                    onClick={() => updateQuantity(product.id, -1)}
                                    className="w-7 h-7 flex items-center justify-center bg-[#E8DCC4] text-[#4A2C2A] font-bold rounded-full hover:bg-[#D97743] hover:text-white transition-all text-sm shadow-sm"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center font-bold text-[#4A2C2A] text-sm">
                                    {orderQuantities[product.id]}
                                  </span>
                                </>
                              ) : null}
                              <button 
                                onClick={() => updateQuantity(product.id, 1)}
                                className={`h-8 px-3 flex items-center justify-center gap-1 font-bold rounded-lg transition-all text-xs shadow-sm ${
                                  orderQuantities[product.id] 
                                    ? 'bg-[#D97743] text-white hover:bg-[#b0582d]' 
                                    : 'bg-[#F5F0E6] text-[#8B4513] hover:bg-[#8B4513] hover:text-white border border-[#E8DCC4]'
                                }`}
                              >
                                {orderQuantities[product.id] ? '+' : 'Añadir'}
                              </button>
                            </div>
                          </td>
                        ) : (
                          <td className="p-4 text-center">
                            <button 
                              onClick={() => requestDeleteProduct(product.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                              title="Eliminar este producto"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        )}

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* AGREGAR NUEVO PRODUCTO EN MODO EDICIÓN */}
          {isEditMode && (
            <div className="p-4 bg-[#F5F0E6] border-t border-[#E8DCC4] flex justify-center">
              <button 
                onClick={handleAddProduct}
                className="flex items-center gap-2 bg-[#8B4513] text-white px-6 py-2.5 rounded-full hover:bg-[#6B3410] transition-all shadow-md font-bold text-sm"
              >
                <Plus size={18} /> Agregar Producto al Inicio
              </button>
            </div>
          )}
        </div>

        {/* NOTAS AL PIE DEL CATALOGO */}
        <div className="mt-8 flex items-start gap-3 bg-[#F5F0E6] p-4 rounded-xl border border-[#E8DCC4] text-xs sm:text-sm text-[#6B4E3D]">
          <Info className="shrink-0 text-[#D97743] mt-0.5" size={18} />
          <div>
            <p className="font-semibold mb-1 text-[#4A2C2A]">Notas sobre las condiciones comerciales:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Los precios exhibidos no incluyen IVA y quedan sujetos a variaciones sin previo aviso.</li>
              <li>Consulte disponibilidad de stock antes de programar retiros o despachos.</li>
              <li>Puede cotizar y enviar el borrador de su lista directamente a nuestro teléfono por el botón inteligente de compra.</li>
            </ul>
          </div>
        </div>
      </main>

      {/* WIDGET DEL CARRITO FLOTANTE (ESTILO NOTA DE COMPRA) */}
      {!isEditMode && orderSummary.items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-[#D97743] shadow-2xl z-50 p-4 transition-transform animate-slideUp">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#FFF5F0] p-3 rounded-full text-[#D97743] shadow-sm relative">
                <ShoppingCart size={24} />
                <span className="absolute -top-1 -right-1 bg-[#8B4513] text-[#FDFBF7] text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {orderSummary.items.length}
                </span>
              </div>
              <div>
                <h4 className="font-bold text-[#4A2C2A] text-base leading-none">Mi Cotización de Pedido</h4>
                <p className="text-xs text-[#8B4513] mt-1">
                  Has seleccionado {orderSummary.items.length} productos diferentes.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto justify-end">
              <div className="text-right">
                <span className="text-xs text-[#8B4513] block uppercase font-bold tracking-wider">Total Estimado</span>
                <span className="text-2xl font-black text-[#D97743]">$ {orderSummary.total}</span>
              </div>

              <div className="flex gap-2 shrink-0">
                <button 
                  onClick={clearOrder}
                  className="px-3 py-2 border border-[#E8DCC4] text-[#8B4513] rounded-xl hover:bg-red-50 hover:text-red-600 font-semibold text-sm transition-colors"
                >
                  Vaciar
                </button>
                <button 
                  onClick={sendWhatsAppOrder}
                  className="px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md transition-all text-sm"
                >
                  <Send size={16} /> Enviar WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-[#E8DCC4] pt-12 pb-8 text-center text-[#8B4513] text-sm flex flex-col items-center gap-4">
        {/* Isotipo circular */}
        <div className="w-10 h-10 bg-[#F5F0E6] rounded-full border border-[#8B4513]/40 flex items-center justify-center">
          <ChefHat size={18} className="text-[#D97743]" />
        </div>
        <p className="font-serif italic font-semibold text-[#4A2C2A]">"sabores que pintan tu paladar"</p>
        <p className="text-xs text-[#8B4513]/80">
          © {new Date().getFullYear()} Punto Sabor Argentina. Emprendimiento Familiar Fundado en 2026.
        </p>
        
        {/* BOTÓN SECRETO ADMIN */}
        <button 
          onClick={() => setIsEditMode(!isEditMode)}
          className="mt-4 p-3 text-[#D97743] bg-white border border-[#E8DCC4] hover:border-[#D97743] hover:bg-[#FDFBF7] rounded-full transition-all opacity-60 hover:opacity-100 shadow-sm flex items-center gap-1.5 text-xs font-semibold"
          title={isEditMode ? "Salir de Edición" : "Ingresar Modo Administrador"}
        >
          {isEditMode ? (
            <>
              <LockOpen size={14} /> Salir del Panel
            </>
          ) : (
            <>
              <Lock size={14} /> Panel Administrador de Precios
            </>
          )}
        </button>
      </footer>

      {/* ================= MODALES DE FEEDBACK PERSONALIZADOS ================= */}

      {/* 1. Modal de Confirmación de Borrado */}
      {modalType === 'confirm_delete' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8DCC4] animate-scaleIn">
            <div className="flex items-center gap-3 text-[#D97743] mb-4">
              <AlertTriangle size={32} />
              <h3 className="text-lg font-bold text-[#4A2C2A]">¿Eliminar Producto del Catálogo?</h3>
            </div>
            <p className="text-sm text-[#6B4E3D] mb-6">
              Esta acción quitará el producto de la lista de forma definitiva una vez que guardes los cambios de edición. Esta operación no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => { setModalType(null); setActiveDeleteId(null); }}
                className="px-4 py-2 border border-[#E8DCC4] rounded-lg text-sm font-semibold text-[#8B4513] hover:bg-gray-50 transition-colors"
              >
                No, mantener
              </button>
              <button 
                onClick={confirmDeleteProduct}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal de Éxito / Guardado */}
      {modalType === 'success' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8DCC4] text-center animate-scaleIn">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 text-green-500 border border-green-200">
              <Check size={36} />
            </div>
            <h3 className="text-xl font-bold text-[#4A2C2A] mb-2">¡Todo Guardado!</h3>
            <p className="text-sm text-[#6B4E3D] mb-6">{modalMessage}</p>
            <button 
              onClick={() => setModalType(null)}
              className="w-full py-2.5 bg-[#8B4513] hover:bg-[#6B3410] text-white rounded-xl font-bold text-sm transition-colors shadow-md"
            >
              Listo, continuar
            </button>
          </div>
        </div>
      )}

      {/* 3. Modal de Error */}
      {modalType === 'error' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-red-200 text-center animate-scaleIn">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500 border border-red-100">
              <X size={36} />
            </div>
            <h3 className="text-xl font-bold text-red-600 mb-2">Hubo un Error</h3>
            <p className="text-sm text-[#6B4E3D] mb-6">{modalMessage}</p>
            <button 
              onClick={() => setModalType(null)}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors shadow-md"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

    </div>
  );
}