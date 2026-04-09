import { motion } from 'motion/react';
import { UserCog, ShoppingBag, Package } from 'lucide-react';

interface RoleSelectionProps {
  onSelectRole: (role: 'manager' | 'seller' | 'warehouse') => void;
}

export function RoleSelection({ onSelectRole }: RoleSelectionProps) {
  const roles = [
    {
      id: 'manager' as const,
      name: 'Gerente',
      description: 'Acceso completo al sistema con todos los módulos y reportes',
      icon: UserCog,
      color: '#0a0a0a',
    },
    {
      id: 'seller' as const,
      name: 'Vendedor',
      description: 'Gestión de ventas, pedidos, clientes y catálogo de productos',
      icon: ShoppingBag,
      color: '#0a0a0a',
    },
    {
      id: 'warehouse' as const,
      name: 'Almacenista',
      description: 'Control de entradas y salidas de inventario, despacho y recepción',
      icon: Package,
      color: '#0a0a0a',
    },
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#fafafa] p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl"
      >
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl text-[#0a0a0a] tracking-tight mb-3"
          >
            Sistema de Gestión de Materiales
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-[#737373]"
          >
            Selecciona tu rol para continuar
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role, index) => {
            const Icon = role.icon;
            return (
              <motion.button
                key={role.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.3 + index * 0.1,
                  ease: [0.16, 1, 0.3, 1]
                }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectRole(role.id)}
                className="bg-white rounded-3xl border border-[rgba(0,0,0,0.06)] p-8 text-left hover:border-[rgba(0,0,0,0.15)] hover:shadow-lg transition-all duration-200 group"
              >
                <div className="flex flex-col items-center text-center">
                  <motion.div
                    whileHover={{ rotate: 5 }}
                    transition={{ duration: 0.2 }}
                    className="p-4 rounded-2xl mb-6"
                    style={{ backgroundColor: `${role.color}15` }}
                  >
                    <Icon size={48} strokeWidth={1.5} style={{ color: role.color }} />
                  </motion.div>

                  <h2 className="text-2xl text-[#0a0a0a] mb-3 tracking-tight">
                    {role.name}
                  </h2>

                  <p className="text-sm text-[#737373] leading-relaxed">
                    {role.description}
                  </p>
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="mt-6 pt-6 border-t border-[rgba(0,0,0,0.06)]"
                >
                  <span className="text-sm text-[#0a0a0a] flex items-center justify-center gap-2">
                    Ingresar
                    <motion.span
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </span>
                </motion.div>
              </motion.button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-12 text-center"
        >
          <p className="text-xs text-[#a3a3a3]">
            Sistema de Control Integral de Materiales de Construcción · 2026
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
