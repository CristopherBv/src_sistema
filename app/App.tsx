import { useState, useEffect } from 'react';
import { Home, Package, ShoppingCart, Warehouse, DollarSign, Users, FileText, BarChart3, LogOut, Receipt, ShoppingBag, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RoleSelection } from './views/RoleSelection';
import { Dashboard } from './views/Dashboard';
import { ProductCatalog } from './views/ProductCatalog';
import { SalesAndOrders } from './views/SalesAndOrders';
import { InventoryControl } from './views/InventoryControl';
import { PurchaseManagement } from './views/PurchaseManagement';
import { SalesHistory } from './views/SalesHistory';
import { CustomerSupplierManagement } from './views/CustomerSupplierManagement';
import { InvoiceReceipt } from './views/InvoiceReceipt';
import { Reports } from './views/Reports';
import { WarehouseView } from './views/WarehouseView';
import { ProductDAO, CustomerDAO, SupplierDAO, generateId } from './dao';
import { Product, Customer, Supplier } from './models';

type UserRole = 'manager' | 'seller' | 'warehouse' | null;

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    initializeSampleData();
  }, []);

  const initializeSampleData = () => {
    const products = ProductDAO.getAll();
    if (products.length === 0) {
      const sampleProducts: Product[] = [
        {
          id: generateId(),
          name: 'Cemento Portland',
          description: 'Cemento de alta resistencia para construcción general',
          price: 8.50,
          stock: 150,
          category: 'Cemento',
          unit: 'bolsa',
          minStock: 30,
          discount: 0,
          imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          name: 'Varilla #3',
          description: 'Varilla de acero corrugado 3/8"',
          price: 12.75,
          stock: 200,
          category: 'Acero',
          unit: 'pieza',
          minStock: 50,
          discount: 5,
          imageUrl: 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=400',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          name: 'Arena',
          description: 'Arena de río para mezcla',
          price: 25.00,
          stock: 80,
          category: 'Agregados',
          unit: 'm3',
          minStock: 20,
          discount: 0,
          imageUrl: 'https://images.unsplash.com/photo-1625740134175-c4fb5be0058d?w=400',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          name: 'Grava',
          description: 'Grava triturada para concreto',
          price: 30.00,
          stock: 60,
          category: 'Agregados',
          unit: 'm3',
          minStock: 15,
          discount: 0,
          imageUrl: 'https://images.unsplash.com/photo-1625740134175-c4fb5be0058d?w=400',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          name: 'Block 15x20x40',
          description: 'Block de concreto hueco',
          price: 1.25,
          stock: 5000,
          category: 'Blocks',
          unit: 'pieza',
          minStock: 1000,
          discount: 10,
          imageUrl: 'https://images.unsplash.com/photo-1590921549833-5f1c9c0f9b98?w=400',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      ProductDAO.save(sampleProducts);

      const sampleCustomers: Customer[] = [
        {
          id: 'cliente-comun',
          firstName: 'Cliente',
          lastName: 'Común',
          name: 'Cliente Común', // Legacy
          email: 'comun@sistema.com',
          phoneCountryCode: '+52',
          phoneNumber: '0000000',
          address: 'N/A',
          preferences: 'Cliente genérico para compras sin registro',
          loyaltyPoints: 0,
          discountPercentage: 0,
          createdAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          firstName: 'Constructora ABC',
          lastName: 'S.A.',
          name: 'Constructora ABC S.A.', // Legacy
          email: 'contacto@abc.com',
          phoneCountryCode: '+52',
          phoneNumber: '5550001',
          address: 'Av. Principal 123',
          preferences: 'Entregas temprano en la mañana',
          loyaltyPoints: 150,
          discountPercentage: 5,
          createdAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          firstName: 'Obras y Proyectos',
          lastName: 'XYZ',
          name: 'Obras y Proyectos XYZ', // Legacy
          email: 'info@xyz.com',
          phoneCountryCode: '+52',
          phoneNumber: '5550002',
          address: 'Calle Secundaria 456',
          preferences: '',
          loyaltyPoints: 80,
          discountPercentage: 3,
          createdAt: new Date().toISOString(),
        },
      ];
      CustomerDAO.save(sampleCustomers);

      const sampleSuppliers: Supplier[] = [
        {
          id: generateId(),
          name: 'Cementos del Norte',
          email: 'ventas@cementosnorte.com',
          phone: '555-1001',
          address: 'Zona Industrial Norte',
          products: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: generateId(),
          name: 'Aceros y Materiales S.A.',
          email: 'contacto@acerosmateriales.com',
          phone: '555-1002',
          address: 'Parque Industrial Este',
          products: [],
          createdAt: new Date().toISOString(),
        },
      ];
      SupplierDAO.save(sampleSuppliers);
    }
  };

  const getTabsForRole = () => {
    if (userRole === 'warehouse') {
      return [];
    }

    const baseTabs = [
      { id: 'dashboard', name: 'Panel Principal', icon: Home },
      { id: 'products', name: 'Productos', icon: Package },
      { id: 'sales-orders', name: 'Ventas y Pedidos', icon: Receipt },
      { id: 'purchases', name: 'Compras', icon: ShoppingBag },
      { id: 'sales-history', name: 'Historial', icon: History },
      { id: 'inventory', name: 'Inventario', icon: Warehouse },
      { id: 'customers', name: 'Clientes y Proveedores', icon: Users },
      { id: 'invoices', name: 'Facturas', icon: FileText },
    ];

    if (userRole === 'manager') {
      baseTabs.push({ id: 'reports', name: 'Reportes', icon: BarChart3 });
    }

    return baseTabs;
  };

  const tabs = getTabsForRole();

  const renderContent = () => {
    if (userRole === 'warehouse') {
      return <WarehouseView />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductCatalog />;
      case 'sales-orders':
        return <SalesAndOrders userRole={userRole} />;
      case 'purchases':
        return <PurchaseManagement userRole={userRole} />;
      case 'sales-history':
        return <SalesHistory />;
      case 'inventory':
        return <InventoryControl />;
      case 'customers':
        return <CustomerSupplierManagement />;
      case 'invoices':
        return <InvoiceReceipt />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setActiveTab('dashboard');
    setSidebarCollapsed(false);
  };

  const getRoleName = () => {
    switch (userRole) {
      case 'manager': return 'Gerente';
      case 'seller': return 'Vendedor';
      case 'warehouse': return 'Almacenista';
      default: return '';
    }
  };

  if (!userRole) {
    return <RoleSelection onSelectRole={setUserRole} />;
  }

  return (
    <div className="size-full flex flex-col bg-[#fafafa]">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white border-b border-[rgba(0,0,0,0.06)] backdrop-blur-xl bg-white/90"
      >
        <div className="px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-[#0a0a0a] tracking-tight">Sistema de Gestión de Materiales de Construcción</h1>
            <p className="text-sm text-[#737373] mt-1">Control integral de productos, ventas e inventario</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-[#0a0a0a]">{getRoleName()}</p>
              <p className="text-xs text-[#737373]">Sesión activa</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-[#f5f5f5] text-[#525252] rounded-xl hover:bg-[#e5e5e5] transition-colors duration-200 flex items-center gap-2"
            >
              <LogOut size={16} strokeWidth={1.5} />
              <span className="text-sm">Salir</span>
            </button>
          </div>
        </div>
      </motion.header>

      <div className="flex flex-1 overflow-hidden">
        {userRole !== 'warehouse' && (
          <motion.aside
            initial={{ opacity: 0, x: -10 }}
            animate={{
              opacity: 1,
              x: 0,
              width: sidebarCollapsed ? 80 : 256
            }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border-r border-[rgba(0,0,0,0.06)] flex flex-col"
          >
            <nav className="p-3 space-y-1 flex-1">
              {tabs.map((tab, index) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.03,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-2.5 rounded-xl transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-[#0a0a0a] text-white shadow-sm'
                        : 'text-[#525252] hover:bg-[#f9f9f9] hover:text-[#0a0a0a]'
                    }`}
                    title={sidebarCollapsed ? tab.name : undefined}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon size={20} className="flex-shrink-0" strokeWidth={1.5} />
                    <AnimatePresence mode="wait">
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-sm whitespace-nowrap overflow-hidden"
                        >
                          {tab.name}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </nav>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-center px-4 py-3 text-[#737373] hover:bg-[#f9f9f9] hover:text-[#0a0a0a] border-t border-[rgba(0,0,0,0.06)] transition-colors duration-200"
              title={sidebarCollapsed ? 'Expandir' : 'Comprimir'}
            >
              <motion.span
                className="text-sm"
                animate={{ rotate: sidebarCollapsed ? 0 : 180 }}
                transition={{ duration: 0.3 }}
              >
                →
              </motion.span>
            </button>
          </motion.aside>
        )}

        <main className="flex-1 overflow-y-auto bg-[#fafafa]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}