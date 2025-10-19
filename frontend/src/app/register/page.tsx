// src/app/register/page.tsx

'use client'; 

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from 'next/navigation'; 
import Link from 'next/link'; // <-- 1. IMPORTA LINK
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function RegisterPage() {
  // ... (Tus estados: name, email, password, error, isSuccessDialogOpen)
  // ... (Tu const router)
  // ... (Tu función handleSubmit completa)

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const router = useRouter(); 

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || (data.errors && data.errors[0].msg) || 'Error desconocido');
        return;
      }

      setIsSuccessDialogOpen(true);

    } catch (err) {
      setError('Error al conectar con el servidor. Inténtalo de nuevo.');
      console.error(err);
    }
  };


  return (
    <> 
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <form
          onSubmit={handleSubmit}
          className="max-w-md w-full p-8 bg-white rounded-lg shadow-md space-y-6"
        >
          <h2 className="text-2xl font-bold text-center">Crear Cuenta</h2>
          
          {/* ... (Input de Name) ... */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              type="text"
              placeholder="Tu Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* ... (Input de Email) ... */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="correo@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* ... (Input de Password) ... */}
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <Button type="submit" className="w-full">
            Registrarse
          </Button>

          {/* --- 2. AÑADE ESTE BLOQUE --- */}
          <div className="text-center text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link href="/login" className="font-medium text-blue-600 hover:underline">
              Inicia sesión aquí
            </Link>
          </div>
          {/* ------------------------- */}
          
        </form>
      </div>

      {/* ... (Tu Dialog de éxito) ... */}
      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¡Registro Exitoso!</DialogTitle>
            <DialogDescription>
              Tu cuenta ha sido creada. Ahora puedes iniciar sesión.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => router.push('/login')}>
              Ir a Iniciar Sesión
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}