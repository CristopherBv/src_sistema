import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, Building, Award } from 'lucide-react';
import { Customer, Supplier } from '../models';
import { CustomerDAO, SupplierDAO, generateId } from '../dao';

export function CustomerSupplierManagement() {
  const [activeTab, setActiveTab] = useState<'customers' | 'suppliers'>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    preferences: '',
    discountPercentage: '',
  });

  const [supplierForm, setSupplierForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setCustomers(CustomerDAO.getAll());
    setSuppliers(SupplierDAO.getAll());
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      const updatedCustomers = customers.map(c =>
        c.id === editingId
          ? {
              ...c,
              ...customerForm,
              discountPercentage: parseFloat(customerForm.discountPercentage),
            }
          : c
      );
      CustomerDAO.save(updatedCustomers);
      setCustomers(updatedCustomers);
    } else {
      const newCustomer: Customer = {
        id: generateId(),
        name: customerForm.name,
        email: customerForm.email,
        phone: customerForm.phone,
        address: customerForm.address,
        preferences: customerForm.preferences,
        loyaltyPoints: 0,
        discountPercentage: parseFloat(customerForm.discountPercentage),
        createdAt: new Date().toISOString(),
      };
      const updatedCustomers = [...customers, newCustomer];
      CustomerDAO.save(updatedCustomers);
      setCustomers(updatedCustomers);
    }

    resetCustomerForm();
  };

  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      const updatedSuppliers = suppliers.map(s =>
        s.id === editingId ? { ...s, ...supplierForm } : s
      );
      SupplierDAO.save(updatedSuppliers);
      setSuppliers(updatedSuppliers);
    } else {
      const newSupplier: Supplier = {
        id: generateId(),
        name: supplierForm.name,
        email: supplierForm.email,
        phone: supplierForm.phone,
        address: supplierForm.address,
        products: [],
        createdAt: new Date().toISOString(),
      };
      const updatedSuppliers = [...suppliers, newSupplier];
      SupplierDAO.save(updatedSuppliers);
      setSuppliers(updatedSuppliers);
    }

    resetSupplierForm();
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingId(customer.id);
    setCustomerForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      preferences: customer.preferences,
      discountPercentage: customer.discountPercentage.toString(),
    });
    setIsModalOpen(true);
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setEditingId(supplier.id);
    setSupplierForm({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
    });
    setIsModalOpen(true);
  };

  const handleDeleteCustomer = (id: string) => {
    if (id === 'cliente-comun') {
      alert('No se puede eliminar el cliente común del sistema');
      return;
    }
    if (confirm('¿Está seguro de eliminar este cliente?')) {
      const updatedCustomers = customers.filter(c => c.id !== id);
      CustomerDAO.save(updatedCustomers);
      setCustomers(updatedCustomers);
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (confirm('¿Está seguro de eliminar este proveedor?')) {
      const updatedSuppliers = suppliers.filter(s => s.id !== id);
      SupplierDAO.save(updatedSuppliers);
      setSuppliers(updatedSuppliers);
    }
  };

  const resetCustomerForm = () => {
    setCustomerForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      preferences: '',
      discountPercentage: '',
    });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const resetSupplierForm = () => {
    setSupplierForm({
      name: '',
      email: '',
      phone: '',
      address: '',
    });
    setEditingId(null);
    setIsModalOpen(false);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#0a0a0a]">Gestión de {activeTab === 'customers' ? 'Clientes' : 'Proveedores'}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1.5} />
          Nuevo {activeTab === 'customers' ? 'Cliente' : 'Proveedor'}
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeTab === 'customers' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Users size={20} strokeWidth={1.5} />
            Clientes
          </div>
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeTab === 'suppliers' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Building size={20} strokeWidth={1.5} />
            Proveedores
          </div>
        </button>
      </div>

      {activeTab === 'customers' ? (
        <div className="grid gap-4">
          {customers.filter(c => c.id !== 'cliente-comun').map((customer) => (
            <div key={customer.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="flex items-center gap-2 mb-3 text-lg font-medium text-[#0a0a0a]">
                    <Users size={20} strokeWidth={1.5} />
                    {customer.name}
                  </h3>
                  <div className="text-sm text-[#525252] space-y-2">
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Email:</span>
                      <span className="text-[#0a0a0a]">{customer.email}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Teléfono:</span>
                      <span className="text-[#0a0a0a]">{customer.phone}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Dirección:</span>
                      <span className="text-[#0a0a0a]">{customer.address}</span>
                    </p>
                    {customer.preferences && (
                      <p className="flex items-start gap-2">
                        <span className="text-[#737373] min-w-[70px]">Preferencias:</span>
                        <span className="text-[#0a0a0a]">{customer.preferences}</span>
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-[rgba(0,0,0,0.06)]">
                      <span className="flex items-center gap-2 bg-[#f3e8ff] text-[#7c3aed] px-3 py-1.5 rounded-xl text-sm font-medium">
                        <Award size={16} strokeWidth={1.5} />
                        {customer.loyaltyPoints} puntos
                      </span>
                      {customer.discountPercentage > 0 && (
                        <span className="bg-[#d1fae5] text-[#059669] px-3 py-1.5 rounded-xl text-sm font-medium">
                          {customer.discountPercentage}% descuento
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditCustomer(customer)}
                    className="text-[#0a0a0a] hover:bg-[#fafafa] p-2 rounded-lg transition-colors duration-200"
                  >
                    <Edit size={18} strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={() => handleDeleteCustomer(customer.id)}
                    className="text-[#ef4444] hover:bg-[#fef2f2] p-2 rounded-lg transition-colors duration-200"
                  >
                    <Trash2 size={18} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {suppliers.map((supplier) => (
            <div key={supplier.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="flex items-center gap-2 mb-3 text-lg font-medium text-[#0a0a0a]">
                    <Building size={20} strokeWidth={1.5} />
                    {supplier.name}
                  </h3>
                  <div className="text-sm text-[#525252] space-y-2">
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Email:</span>
                      <span className="text-[#0a0a0a]">{supplier.email}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Teléfono:</span>
                      <span className="text-[#0a0a0a]">{supplier.phone}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-[#737373] min-w-[70px]">Dirección:</span>
                      <span className="text-[#0a0a0a]">{supplier.address}</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditSupplier(supplier)}
                    className="text-[#0a0a0a] hover:bg-[#fafafa] p-2 rounded-lg transition-colors duration-200"
                  >
                    <Edit size={18} strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={() => handleDeleteSupplier(supplier.id)}
                    className="text-[#ef4444] hover:bg-[#fef2f2] p-2 rounded-lg transition-colors duration-200"
                  >
                    <Trash2 size={18} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && activeTab === 'customers' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">
                {editingId ? 'Editar Cliente' : 'Nuevo Cliente'}
              </h2>
              <form onSubmit={handleCustomerSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Nombre</label>
                    <input
                      type="text"
                      required
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Teléfono</label>
                    <input
                      type="tel"
                      required
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Dirección</label>
                    <input
                      type="text"
                      required
                      value={customerForm.address}
                      onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Preferencias</label>
                    <textarea
                      value={customerForm.preferences}
                      onChange={(e) => setCustomerForm({ ...customerForm, preferences: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Descuento (%)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      step="0.01"
                      value={customerForm.discountPercentage}
                      onChange={(e) => setCustomerForm({ ...customerForm, discountPercentage: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
                  >
                    {editingId ? 'Actualizar' : 'Crear'}
                  </button>
                  <button
                    type="button"
                    onClick={resetCustomerForm}
                    className="flex-1 bg-[#d4d4d4] text-[#525252] py-2.5 rounded-xl hover:bg-[#a3a3a3] font-medium transition-colors duration-200"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && activeTab === 'suppliers' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">
                {editingId ? 'Editar Proveedor' : 'Nuevo Proveedor'}
              </h2>
              <form onSubmit={handleSupplierSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Nombre</label>
                    <input
                      type="text"
                      required
                      value={supplierForm.name}
                      onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={supplierForm.email}
                      onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Teléfono</label>
                    <input
                      type="tel"
                      required
                      value={supplierForm.phone}
                      onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Dirección</label>
                    <input
                      type="text"
                      required
                      value={supplierForm.address}
                      onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
                  >
                    {editingId ? 'Actualizar' : 'Crear'}
                  </button>
                  <button
                    type="button"
                    onClick={resetSupplierForm}
                    className="flex-1 bg-[#d4d4d4] text-[#525252] py-2.5 rounded-xl hover:bg-[#a3a3a3] font-medium transition-colors duration-200"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
