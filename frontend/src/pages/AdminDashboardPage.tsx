import React, { useState, useEffect } from 'react';
import { useAdminStore } from '../stores/adminStore';
import { useBookStore } from '../stores/bookStore';
import { useAuthStore } from '../stores/authStore';
import { BookResponse } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { BookFormModal } from '../components/catalog/BookFormModal';
import { authApi } from '../services/api';
import { BookOpen, Users, Trash2, Plus, RefreshCw, Unlock, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export const AdminDashboardPage: React.FC = () => {
  const { stats, fetchStats, unblockUser, isLoading, error } = useAdminStore();
  const { books, fetchBooks, deleteBook } = useBookStore();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'STATS' | 'BOOKS' | 'UNBLOCK' | 'CREATE_USER'>('STATS');
  const [isCreateBookOpen, setIsCreateBookOpen] = useState(false);

  // Unblock Form State
  const [unblockUserId, setUnblockUserId] = useState('');
  const [unblockAdminEmail, setUnblockAdminEmail] = useState(user?.email || '');
  const [unblockReason, setUnblockReason] = useState('Devolución de libros y pago de recargo');
  const [isSubmittingUnblock, setIsSubmittingUnblock] = useState(false);

  // Create User State (for Admin)
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'ADMIN' | 'BIBLIOTECARIO'>('BIBLIOTECARIO');
  const [isSubmittingCreateUser, setIsSubmittingCreateUser] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchBooks();
  }, []);

  const handleDeleteBook = async (book: BookResponse) => {
    if (book.statusCode !== 'DISPONIBLE') {
      toast.error('Solo se pueden eliminar libros en estado DISPONIBLE');
      return;
    }
    if (!window.confirm(`¿Eliminar libro "${book.title}"?`)) return;

    try {
      await deleteBook(book.id);
      toast.success('Libro eliminado correctamente');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al eliminar libro');
    }
  };

  const handleUnblockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(unblockUserId, 10);
    if (isNaN(id) || id <= 0) {
      toast.error('Ingresa un ID de usuario válido');
      return;
    }
    if (!unblockAdminEmail) {
      toast.error('Ingresa el correo del administrador');
      return;
    }

    setIsSubmittingUnblock(true);
    try {
      await unblockUser(id, {
        adminEmail: unblockAdminEmail,
        reason: unblockReason,
      });
      toast.success(`Usuario #${id} desbloqueado exitosamente`);
      setUnblockUserId('');
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al desbloquear usuario');
    } finally {
      setIsSubmittingUnblock(false);
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) {
      toast.error('Completa todos los campos obligatorios');
      return;
    }

    setIsSubmittingCreateUser(true);
    try {
      await authApi.register({
        name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole,
      });
      toast.success(`Usuario ${newUserName} (${newUserRole}) registrado exitosamente`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al crear el usuario');
    } finally {
      setIsSubmittingCreateUser(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Panel de Administración
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Estadísticas del sistema, catálogo, desbloqueo y gestión de usuarios.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            fetchStats();
            fetchBooks();
          }}
          isLoading={isLoading}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Actualizar
        </Button>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('STATS')}
          className={`pb-2 border-b-2 transition-colors ${
            activeTab === 'STATS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Estadísticas
        </button>
        <button
          onClick={() => setActiveTab('BOOKS')}
          className={`pb-2 border-b-2 transition-colors ${
            activeTab === 'BOOKS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Libros ({books.length})
        </button>
        <button
          onClick={() => setActiveTab('UNBLOCK')}
          className={`pb-2 border-b-2 transition-colors ${
            activeTab === 'UNBLOCK'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Desbloquear Cuentas
        </button>
        <button
          onClick={() => setActiveTab('CREATE_USER')}
          className={`pb-2 border-b-2 transition-colors ${
            activeTab === 'CREATE_USER'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Crear Usuario (Admin/Bibliotecario)
        </button>
      </div>

      {/* Tab: Stats */}
      {activeTab === 'STATS' && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-slate-500 font-medium">Total Libros</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{stats.totalBooks}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-emerald-600 font-medium">Disponibles</div>
            <div className="text-xl font-bold text-emerald-600 mt-1">{stats.availableBooks}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-amber-600 font-medium">Prestados</div>
            <div className="text-xl font-bold text-amber-600 mt-1">{stats.borrowedBooks}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-blue-600 font-medium">Préstamos Activos</div>
            <div className="text-xl font-bold text-blue-600 mt-1">{stats.activeLoans}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-purple-600 font-medium">Reservados</div>
            <div className="text-xl font-bold text-purple-600 mt-1">{stats.reservedBooks}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs text-rose-600 font-medium">Cuentas Bloqueadas</div>
            <div className="text-xl font-bold text-rose-600 mt-1">{stats.blockedUsers}</div>
          </div>
        </div>
      )}

      {/* Tab: Books Management */}
      {activeTab === 'BOOKS' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateBookOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Nuevo Libro
            </Button>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Título</th>
                  <th className="px-4 py-3">Autor</th>
                  <th className="px-4 py-3">ISBN</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-slate-500">{b.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{b.title}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{b.author}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{b.isbn}</td>
                    <td className="px-4 py-3">
                      <Badge variant={b.statusCode === 'DISPONIBLE' ? 'success' : 'warning'} size="sm">
                        {b.statusName || b.statusCode}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {b.statusCode === 'DISPONIBLE' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteBook(b)}
                          className="px-2 py-1 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Unblock User */}
      {activeTab === 'UNBLOCK' && (
        <div className="max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Unlock className="w-4 h-4 text-emerald-600" />
            Desbloquear Usuario por ID
          </div>

          <form onSubmit={handleUnblockSubmit} className="space-y-3">
            <Input
              label="ID de Usuario a Desbloquear *"
              type="number"
              placeholder="Ej. 4"
              value={unblockUserId}
              onChange={(e) => setUnblockUserId(e.target.value)}
              required
            />

            <Input
              label="Correo del Administrador *"
              type="email"
              placeholder="admin@library.com"
              value={unblockAdminEmail}
              onChange={(e) => setUnblockAdminEmail(e.target.value)}
              required
            />

            <div className="space-y-1 text-left">
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Motivo del Desbloqueo *
              </label>
              <textarea
                rows={2}
                value={unblockReason}
                onChange={(e) => setUnblockReason(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Especifica el motivo..."
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingUnblock}
              className="w-full justify-center"
              leftIcon={<Unlock className="w-4 h-4" />}
            >
              Desbloquear Usuario
            </Button>
          </form>
        </div>
      )}

      {/* Tab: Create User by Admin */}
      {activeTab === 'CREATE_USER' && (
        <div className="max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <UserPlus className="w-4 h-4 text-blue-600" />
            Crear Usuario desde Administración
          </div>
          <p className="text-xs text-slate-500">
            Como administrador autenticado puedes dar de alta nuevos usuarios con rol <strong>ADMIN</strong> o <strong>BIBLIOTECARIO</strong>.
          </p>

          <form onSubmit={handleCreateUserSubmit} className="space-y-3">
            <Input
              label="Nombre Completo *"
              placeholder="Ej. Carlos Administrador"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              required
            />

            <Input
              label="Correo Electrónico *"
              type="email"
              placeholder="correo@ejemplo.com"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              required
            />

            <Input
              label="Contraseña *"
              type="password"
              placeholder="••••••••"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              required
            />

            <div className="space-y-1 text-left">
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                Rol Asignado *
              </label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as 'ADMIN' | 'BIBLIOTECARIO')}
                className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
              >
                <option value="BIBLIOTECARIO">Bibliotecario</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmittingCreateUser}
              className="w-full justify-center mt-2"
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Registrar Usuario
            </Button>
          </form>
        </div>
      )}

      <BookFormModal
        isOpen={isCreateBookOpen}
        onClose={() => {
          setIsCreateBookOpen(false);
          fetchBooks();
        }}
      />
    </div>
  );
};
