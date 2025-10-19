// src/app/page.tsx

import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirige al usuario a la página de login 
  // cuando intente visitar la ruta raíz (/)
  redirect('/login');

  // No es necesario retornar nada, ya que la redirección
  // interrumpe la renderización.
}