// src/app/login/page.tsx

'use client'; 

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // <-- 1. IMPORTA LINK
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    // ... (toda tu lógica de handleSubmit se queda igual)
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Error al iniciar sesión');
        return;
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      
      router.push('/dashboard'); 

    } catch (err) {
      setError('Error al conectar con el servidor. Inténtalo de nuevo.');
      console.error(err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full p-8 bg-white rounded-lg shadow-md space-y-6"
      >
        <h2 className="text-2xl font-bold text-center">Iniciar Sesión</h2>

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
          Entrar
        </Button>

        {/* --- 2. AÑADE ESTE BLOQUE --- */}
        <div className="text-center text-sm">
          ¿No tienes una cuenta?{' '}
          <Link href="/register" className="font-medium text-blue-600 hover:underline">
            Regístrate aquí
          </Link>
        </div>
        {/* ------------------------- */}
        
      </form>
    </div>
  );
}