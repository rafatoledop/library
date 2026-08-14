import React, { useEffect } from 'react';
import { useLoanStore } from '../stores/loanStore';
import { useAuthStore } from '../stores/authStore';
import { LoanResponse } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { RotateCcw, Bookmark, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export const MyLoansPage: React.FC = () => {
  const { loans, fetchMyLoans, returnBook, isLoading, error } = useLoanStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (user?.email) {
      fetchMyLoans(user.email);
    }
  }, [user?.email]);

  const handleReturn = async (loan: LoanResponse) => {
    if (!window.confirm(`¿Confirmas la devolución del libro "${loan.bookTitle}"?`)) {
      return;
    }
    try {
      await returnBook(loan.id, user?.email);
      toast.success(`Libro "${loan.bookTitle}" devuelto correctamente`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al devolver el libro');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Mis Préstamos
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Préstamos registrados
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => user?.email && fetchMyLoans(user.email)}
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

      {/* Loans Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Libro</th>
                <th className="px-4 py-3">Fecha Préstamo</th>
                <th className="px-4 py-3">Fecha Límite</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    {isLoading ? 'Cargando préstamos...' : 'No tienes préstamos registrados.'}
                  </td>
                </tr>
              ) : (
                loans.map((loan) => {
                  const isReturned = !!loan.returnDate;
                  const isOverdue = !isReturned && (loan.isLate || loan.dueDate < todayStr);

                  return (
                    <tr key={loan.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {loan.bookTitle}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {loan.loanDate}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {loan.dueDate}
                      </td>
                      <td className="px-4 py-3">
                        {isReturned ? (
                          <Badge variant="neutral" size="sm">
                            Devuelto ({loan.returnDate})
                          </Badge>
                        ) : isOverdue ? (
                          <Badge variant="danger" size="sm" dot>
                            ⚠️ Vencido
                          </Badge>
                        ) : (
                          <Badge variant="success" size="sm" dot>
                            En plazo
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isReturned && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleReturn(loan)}
                            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                            className="px-2.5 py-1 text-xs"
                          >
                            Devolver
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
