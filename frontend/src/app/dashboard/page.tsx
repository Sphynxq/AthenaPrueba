// src/app/dashboard/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
// ... (Todos tus imports de ShadCN: Card, Button, Dialog, Input, Label, Select)
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";


// --- Interfaces (Tipos) ---
interface IUser { /* ... */ name: string; email: string; }
interface IService { /* ... */ _id: string; type: 'internet' | 'tv'; plan_name: string; price: number; }
interface IContract { /* ... */ _id: string; contract_number: string; status: string; start_date: string; services: IService[]; }

// NUEVO: Interface para el Catálogo de Planes
interface IServicePlan {
  _id: string;
  plan_name: string;
  price: number;
  type: 'internet' | 'tv';
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<IUser | null>(null);
  const [contracts, setContracts] = useState<IContract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // NUEVO: Estado para guardar el catálogo de planes
  const [plans, setPlans] = useState<IServicePlan[]>([]);

  // --- Estados para Modales ---
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
  const [serviceModalError, setServiceModalError] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [contractModalError, setContractModalError] = useState<string | null>(null);
  const [contractNumber, setContractNumber] = useState<string>('');
  const [contractStatus, setContractStatus] = useState<string>('active');
  const [contractStartDate, setContractStartDate] = useState<string>('');
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>([]);

  // NUEVO: Estados para el modal "Crear Plan"
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState<string>('');
  const [planType, setPlanType] = useState<'internet' | 'tv'>('internet');
  const [planModalError, setPlanModalError] = useState<string | null>(null);
  
  // --- (Estados del formulario de contrato y servicio los moveremos dentro de su modal) ---

  // --- MODIFICADO: fetchData ahora obtiene planes, contratos y usuario ---
  const fetchData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    try {
      setIsLoading(true);
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      // Hacemos 3 peticiones en paralelo
      const [meRes, contractsRes, plansRes] = await Promise.all([
        fetch('http://localhost:8000/api/auth/me', { headers }),
        fetch('http://localhost:8000/api/contracts', { headers }),
        fetch('http://localhost:8000/api/plans', { headers }) // <-- NUEVO
      ]);

      if (!meRes.ok || !contractsRes.ok || !plansRes.ok) {
        // Si hay algún error de autenticación, limpiamos el token y redirigimos
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }
      
      const userData = await meRes.json();
      const contractsData = await contractsRes.json();
      const plansData = await plansRes.json(); // <-- NUEVO

      setUser(userData);
      setContracts(contractsData);
      setPlans(plansData); // <-- NUEVO

    } catch (err) {
      // En caso de error de conexión, también limpiamos el token
      localStorage.removeItem('token');
      setError('No se pudo conectar al servidor. La sesión ha expirado.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Función para manejar la selección de planes
  const handlePlanToggle = (planId: string) => {
    setSelectedPlanIds(prev => {
      if (prev.includes(planId)) {
        return prev.filter(id => id !== planId);
      } else {
        return [...prev, planId];
      }
    });
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  // Función para calcular el costo total de servicios
  const calculateTotalCost = (services: IService[]) => {
    return services.reduce((total, service) => total + service.price, 0);
  };


  // --- Función para crear nuevo contrato ---
  const handleContractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContractModalError(null);
    
    if (!contractNumber.trim()) {
      setContractModalError('El número de contrato es obligatorio.');
      return;
    }
    
    if (!contractStartDate) {
      setContractModalError('La fecha de inicio es obligatoria.');
      return;
    }
    
    // Validar que la fecha sea válida
    const startDate = new Date(contractStartDate);
    if (isNaN(startDate.getTime())) {
      setContractModalError('La fecha de inicio debe ser una fecha válida.');
      return;
    }
    
    // Convertir fecha a formato ISO8601
    const isoDate = startDate.toISOString();
    
    if (selectedPlanIds.length === 0) {
      setContractModalError('Debes seleccionar al menos un plan de servicio.');
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      setContractModalError('Error de autenticación.');
      return;
    }

    try {
      const res = await fetch('http://localhost:8000/api/contracts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contract_number: contractNumber,
          status: contractStatus,
          start_date: isoDate,
          servicePlanIds: selectedPlanIds
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setContractModalError(data.message || (data.errors && data.errors[0].msg) || 'Error al crear contrato.');
      } else {
        setIsContractModalOpen(false);
        setContractNumber('');
        setContractStatus('active');
        setContractStartDate('');
        setSelectedPlanIds([]);
        fetchData(); // Refresca la lista de contratos
      }
    } catch (err) {
      setContractModalError('Error de conexión al crear el contrato.');
    }
  };

  // --- Función para añadir servicio a un contrato ---
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServiceModalError(null);
    
    if (!selectedPlanId) {
      setServiceModalError('Debes seleccionar un plan de servicio.');
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      setServiceModalError('Error de autenticación.');
      return;
    }

    try {
      // Primero obtenemos el contrato actual para ver qué servicios ya tiene
      const contractRes = await fetch(`http://localhost:8000/api/contracts/${selectedContractId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!contractRes.ok) {
        setServiceModalError('Error al obtener los datos del contrato.');
        return;
      }

      const contractData = await contractRes.json();
      
      // Obtenemos los IDs de servicios actuales y añadimos el nuevo
      const currentServiceIds = contractData.services ? contractData.services.map((s: any) => s._id || s.plan_id) : [];
      const updatedServiceIds = [...currentServiceIds, selectedPlanId];

      // Actualizamos el contrato con los nuevos servicios
      const res = await fetch(`http://localhost:8000/api/contracts/${selectedContractId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contract_number: contractData.contract_number,
          status: contractData.status,
          start_date: contractData.start_date,
          servicePlanIds: updatedServiceIds
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setServiceModalError(data.message || (data.errors && data.errors[0].msg) || 'Error al añadir servicio.');
      } else {
        setIsServiceModalOpen(false);
        setSelectedPlanId('');
        setSelectedContractId(null);
        fetchData(); // Refresca la lista de contratos
      }
    } catch (err) {
      setServiceModalError('Error de conexión al añadir el servicio.');
    }
  };

  // --- NUEVO: Función para tu "Botón Independiente" ---
  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanModalError(null);
    
    // Validación del precio
    if (!planPrice.trim()) {
      setPlanModalError('El precio mensual es obligatorio.');
      return;
    }
    
    const priceNumber = parseFloat(planPrice);
    if (isNaN(priceNumber) || priceNumber <= 0) {
      setPlanModalError('Por favor, ingresa un precio válido mayor a 0.');
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      setPlanModalError('Error de autenticación.');
      return;
    }

    try {
      const res = await fetch('http://localhost:8000/api/plans', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          plan_name: planName,
          price: priceNumber,
          type: planType
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setPlanModalError(data.message || (data.errors && data.errors[0].msg) || 'Error al crear plan.');
      } else {
        setIsPlanModalOpen(false); // Cierra el modal
        setPlanName(''); // Limpia el formulario
        setPlanPrice('');
        fetchData(); // ¡Refresca todo, incluida la lista de planes!
      }
    } catch (err) {
      setPlanModalError('Error de conexión al crear el plan.');
    }
  };
  // ----------------------------------------------------

  if (isLoading && !user) {
    return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  }
  if (error) {
    return <div className="flex h-screen items-center justify-center text-red-500">{error}</div>;
  }

  return (
    <>
      <div className="container mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Panel Principal</h1>
            <p className="text-xl">Bienvenido, {user?.name} ({user?.email})</p>
          </div>
          {/* --- MODIFICADO: Contenedor para botones --- */}
          <div className="flex gap-2">
            <Button onClick={() => {
              setIsContractModalOpen(true);
              setContractModalError(null);
              setContractNumber('');
              setContractStatus('active');
              setContractStartDate('');
              setSelectedPlanIds([]);
            }}>
              Crear Nuevo Contrato
            </Button>
            {/* --- NUEVO: Botón para "Crear Plan" --- */}
            <Button variant="secondary" onClick={() => {
              setIsPlanModalOpen(true);
              setPlanModalError(null); // Limpia errores previos
              setPlanName('');
              setPlanPrice('');
              setPlanType('internet');
            }}>
              Crear Plan de Servicio
            </Button>
            {/* --- Botón para cerrar sesión --- */}
            <Button variant="destructive" onClick={handleLogout}>
              Cerrar Sesión
            </Button>
            {/* ------------------------------------- */}
          </div>
        </div>

        <h2 className="text-2xl font-semibold mb-4">Tus Contratos</h2>
        {/* ... (El .map de los contratos se queda igual por ahora) ... */}
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {contracts.length === 0 ? (
            <p>No tienes contratos activos.</p>
          ) : (
            contracts.map((contract) => (
              <Card key={contract._id} className="flex flex-col">
                <CardHeader>
                  <CardTitle>Contrato #{contract.contract_number}</CardTitle>
                  <CardDescription>
                    Estado: <span className="font-medium text-black">{contract.status}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <h4 className="font-semibold mb-2">Servicios Incluidos:</h4>
                  {contract.services?.length > 0 ? (
                    <>
                      <ul className="list-disc pl-5 space-y-2 mb-3">
                        {contract.services.map((service) => (
                          <li key={service._id}>
                            <span className="capitalize">{service.type}</span> - {service.plan_name}
                            <span className="float-right font-medium">${service.price}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="border-t pt-2 mt-3">
                        <div className="flex justify-between items-center font-bold text-lg">
                          <span>Total Mensual:</span>
                          <span className="text-green-600">${calculateTotalCost(contract.services).toFixed(2)}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">No hay servicios asociados.</p>
                  )}
                </CardContent>
                <CardFooter>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSelectedContractId(contract._id);
                      setSelectedPlanId('');
                      setServiceModalError(null);
                      setIsServiceModalOpen(true);
                    }}
                  >
                    Añadir Servicio
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* --- Modal de Crear Contrato --- */}
      <Dialog open={isContractModalOpen} onOpenChange={setIsContractModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Nuevo Contrato</DialogTitle>
            <DialogDescription>
              Crea un nuevo contrato para tus servicios.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleContractSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contractNumber">Número de Contrato</Label>
              <Input
                id="contractNumber"
                value={contractNumber}
                onChange={(e) => setContractNumber(e.target.value)}
                placeholder="Ej: 001, 002, etc."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contractStatus">Estado del Contrato</Label>
              <Select
                value={contractStatus}
                onValueChange={setContractStatus}
              >
                <SelectTrigger id="contractStatus">
                  <SelectValue placeholder="Selecciona un estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                  <SelectItem value="suspended">Suspendido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contractStartDate">Fecha de Inicio</Label>
              <Input
                id="contractStartDate"
                type="date"
                value={contractStartDate}
                onChange={(e) => setContractStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Planes de Servicio</Label>
              <div className="max-h-40 overflow-y-auto border rounded-md p-3 space-y-2">
                {plans.length > 0 ? (
                  plans.map((plan) => (
                    <div key={plan._id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`plan-${plan._id}`}
                        checked={selectedPlanIds.includes(plan._id)}
                        onCheckedChange={() => handlePlanToggle(plan._id)}
                      />
                      <Label
                        htmlFor={`plan-${plan._id}`}
                        className="text-sm font-normal cursor-pointer flex-1"
                      >
                        {plan.plan_name} - ${plan.price} ({plan.type})
                      </Label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No hay planes disponibles. Crea algunos planes primero.</p>
                )}
              </div>
              {selectedPlanIds.length > 0 && (
                <p className="text-sm text-blue-600">
                  {selectedPlanIds.length} plan{selectedPlanIds.length > 1 ? 'es' : ''} seleccionado{selectedPlanIds.length > 1 ? 's' : ''}
                </p>
              )}
            </div>
            {contractModalError && (
              <p className="text-red-500 text-sm text-center">{contractModalError}</p>
            )}
            <DialogFooter>
              <Button type="submit">Crear Contrato</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* --- Modal de Añadir Servicio --- */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Añadir Servicio al Contrato</DialogTitle>
            <DialogDescription>
              Selecciona un plan de servicio para añadir a este contrato.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleServiceSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="servicePlan">Plan de Servicio</Label>
              <Select
                value={selectedPlanId}
                onValueChange={setSelectedPlanId}
              >
                <SelectTrigger id="servicePlan">
                  <SelectValue placeholder="Selecciona un plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.length > 0 ? (
                    plans.map((plan) => (
                      <SelectItem key={plan._id} value={plan._id}>
                        {plan.plan_name} - ${plan.price} ({plan.type})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled>
                      No hay planes disponibles
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {serviceModalError && (
              <p className="text-red-500 text-sm text-center">{serviceModalError}</p>
            )}
            <DialogFooter>
              <Button type="submit">Añadir Servicio</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* --- NUEVO: Modal (Dialog) para crear PLAN DE SERVICIO --- */}
      <Dialog open={isPlanModalOpen} onOpenChange={setIsPlanModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Nuevo Plan de Servicio</DialogTitle>
            <DialogDescription>
              Este plan estará disponible en el catálogo para añadir a nuevos contratos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePlanSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="planName">Nombre del Plan</Label>
              <Input
                id="planName"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="Ej: Fibra 100mb"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planPrice">Precio Mensual</Label>
              <Input
                id="planPrice"
                type="number"
                value={planPrice}
                onChange={(e) => setPlanPrice(e.target.value)}
                placeholder="Ej: 29.99"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planType">Tipo de Servicio</Label>
              <Select
                value={planType}
                onValueChange={(value: 'internet' | 'tv') => setPlanType(value)}
              >
                <SelectTrigger id="planType">
                  <SelectValue placeholder="Selecciona un tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internet">Internet</SelectItem>
                  <SelectItem value="tv">TV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {planModalError && (
              <p className="text-red-500 text-sm text-center">{planModalError}</p>
            )}
            <DialogFooter>
              <Button type="submit">Crear Plan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* ------------------------------------------------- */}
    </>
  );
}