import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, LogIn, UserPlus, Search } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { authLoginSchema, AuthLoginFormData, userRegisterSchema, UserRegisterFormData } from '../schemas';
import { useAuthStore } from '../stores/authStore';
import { fetchBookByIsbn } from '../services/isbnService';
import { ExternalBookDto } from '../types';
import { toast } from 'sonner';

export const LoginPage: React.FC = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const { login, register: registerUser, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  // Public Free ISBN Lookup State
  const [freeIsbn, setFreeIsbn] = useState('');
  const [freeLookupResult, setFreeLookupResult] = useState<ExternalBookDto | null>(null);
  const [isSearchingFreeIsbn, setIsSearchingFreeIsbn] = useState(false);
  const [freeLookupError, setFreeLookupError] = useState<string | null>(null);

  // Login form
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: isLoginSubmitting },
  } = useForm<AuthLoginFormData>({
    resolver: zodResolver(authLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Register form (Creates normal user: BIBLIOTECARIO)
  const {
    register: registerNewUser,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors, isSubmitting: isRegisterSubmitting },
  } = useForm<UserRegisterFormData>({
    resolver: zodResolver(userRegisterSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'BIBLIOTECARIO',
    },
  });

  const onLogin = async (data: AuthLoginFormData) => {
    try {
      await login(data.email, data.password);
      toast.success('Sesión iniciada correctamente');
      navigate('/catalog');
    } catch (err: any) {
      toast.error(err.message || 'Error al iniciar sesión');
    }
  };

  const onRegister = async (data: UserRegisterFormData) => {
    try {
      await registerUser(data.name, data.email, data.password, 'BIBLIOTECARIO');
      toast.success('Usuario registrado e ingresado correctamente');
      navigate('/catalog');
    } catch (err: any) {
      toast.error(err.message || 'Error al registrar usuario');
    }
  };

  const handleFreeIsbnLookup = async () => {
    setFreeLookupError(null);
    setFreeLookupResult(null);
    const clean = freeIsbn.replace(/[-\s]/g, '');
    if (!clean) {
      setFreeLookupError('Ingresa un número de ISBN');
      return;
    }
    setIsSearchingFreeIsbn(true);
    try {
      const result = await fetchBookByIsbn(clean);
      setFreeLookupResult(result);
    } catch (err: any) {
      setFreeLookupError(err.message || 'No se encontró el libro');
    } finally {
      setIsSearchingFreeIsbn(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white mb-1">
          <BookOpen className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">BiblioTech</h1>
        <p className="text-xs text-slate-500">Sistema de Gestión de Biblioteca</p>
      </div>

      {/* Auth Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {/* Toggle Mode */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(false);
              clearError();
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              !isRegisterMode
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(true);
              clearError();
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              isRegisterMode
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Registrarse
          </button>
        </div>

        {!isRegisterMode ? (
          <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
            <Input
              label="Correo Electrónico"
              type="email"
              placeholder="correo@ejemplo.com"
              error={loginErrors.email?.message}
              {...registerLogin('email')}
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={loginErrors.password?.message}
              {...registerLogin('password')}
            />

            {error && (
              <p className="text-xs text-rose-500 font-medium">{error}</p>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoginSubmitting || isLoading}
              className="w-full justify-center mt-2"
              leftIcon={<LogIn className="w-4 h-4" />}
            >
              Iniciar Sesión
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-4">
            <Input
              label="Nombre Completo *"
              placeholder="Nombre y Apellido"
              error={registerErrors.name?.message}
              {...registerNewUser('name')}
            />

            <Input
              label="Correo Electrónico *"
              type="email"
              placeholder="correo@ejemplo.com"
              error={registerErrors.email?.message}
              {...registerNewUser('email')}
            />

            <Input
              label="Contraseña *"
              type="password"
              placeholder="••••••••"
              error={registerErrors.password?.message}
              {...registerNewUser('password')}
            />

            {error && (
              <p className="text-xs text-rose-500 font-medium">{error}</p>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isRegisterSubmitting || isLoading}
              className="w-full justify-center mt-2"
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Crear Cuenta
            </Button>
          </form>
        )}
      </div>

      {/* Free Public ISBN Lookup Box */}
      <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-3">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
          <Search className="w-4 h-4 text-blue-600" />
          <span>Búsqueda Libre por ISBN (Pública)</span>
        </div>
        <p className="text-slate-500 text-[11px]">
          Consulta información de libros directamente sin iniciar sesión.
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            value={freeIsbn}
            onChange={(e) => setFreeIsbn(e.target.value)}
            placeholder="Ej. 9780132350884"
            className="flex-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleFreeIsbnLookup}
            isLoading={isSearchingFreeIsbn}
          >
            Buscar
          </Button>
        </div>

        {freeLookupError && (
          <p className="text-rose-500 font-medium text-[11px]">{freeLookupError}</p>
        )}

        {freeLookupResult && (
          <div className="flex gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            {(freeLookupResult.coverUrl || freeLookupResult.isbn) && (
              <img
                src={
                  freeLookupResult.coverUrl ||
                  `https://covers.openlibrary.org/b/isbn/${freeLookupResult.isbn?.replace(/[-\s]/g, '')}-M.jpg`
                }
                alt={freeLookupResult.title || 'Portada'}
                className="w-14 h-20 object-cover rounded-lg bg-slate-100 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                {freeLookupResult.title}
              </div>
              <div className="text-slate-600 dark:text-slate-300 line-clamp-1">
                Autor: <span className="font-medium">{freeLookupResult.author || 'Desconocido'}</span>
              </div>
              <div className="text-slate-500 text-[10px] flex flex-wrap gap-2">
                {freeLookupResult.publicationYear && (
                  <span>Año: <strong>{freeLookupResult.publicationYear}</strong></span>
                )}
                {freeLookupResult.isbn && (
                  <span>ISBN: <strong className="font-mono">{freeLookupResult.isbn}</strong></span>
                )}
              </div>
              {freeLookupResult.subjects && (
                <div className="text-[10px] text-slate-400 line-clamp-1 bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                  {freeLookupResult.subjects}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
