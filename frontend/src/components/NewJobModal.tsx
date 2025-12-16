import React, { useState, useEffect } from 'react';
import { X, Search, Plus, Car, User, ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { ClientService, VehicleService, JobService } from '../services/api';
import type { Client, Vehicle, Job } from '../services/api';

interface NewJobModalProps {
    isOpen: boolean;
    onClose: () => void;
    onJobCreated: () => void;
}

const NewJobModal: React.FC<NewJobModalProps> = ({ isOpen, onClose, onJobCreated }) => {
    const [step, setStep] = useState(1); // 1: Client, 2: Vehicle, 3: Job Details
    const [searchTerm, setSearchTerm] = useState('');
    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

    // New entity forms
    const [isCreatingClient, setIsCreatingClient] = useState(false);
    const [newClient, setNewClient] = useState<Client>({ name: '', phone: '', email: '', address: '' });

    const [isCreatingVehicle, setIsCreatingVehicle] = useState(false);
    const [newVehicle, setNewVehicle] = useState<Vehicle>({
        make: '', model: '', year: new Date().getFullYear(), color: '', vin: '', plate: ''
    });

    const [jobData, setJobData] = useState<Job>({
        description: '',
        estimatedCost: 0,
        status: 'PENDING',
        estimatedCompletionDate: ''
    });

    const vehicleMakes = [
        "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler", "Dodge", "Fiat", "Ford",
        "GMC", "Honda", "Hyundai", "Infiniti", "Jaguar", "Jeep", "Kia", "Land Rover", "Lexus", "Lincoln",
        "Mazda", "Mercedes-Benz", "Mini", "Mitsubishi", "Nissan", "Porsche", "Ram", "Subaru", "Tesla",
        "Toyota", "Volkswagen", "Volvo"
    ];

    useEffect(() => {
        if (isOpen) {
            loadClients();
            setStep(1);
            setSelectedClient(null);
            setSelectedVehicle(null);
            setSearchTerm('');
            setIsCreatingClient(false);
            setIsCreatingVehicle(false);
            setJobData({ description: '', estimatedCost: 0, status: 'PENDING', estimatedCompletionDate: '' });
        }
    }, [isOpen]);

    useEffect(() => {
        if (searchTerm) {
            const results = clients.filter(client =>
                client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.phone.includes(searchTerm)
            );
            setFilteredClients(results);
        } else {
            setFilteredClients(clients);
        }
    }, [searchTerm, clients]);

    const loadClients = async () => {
        try {
            const response = await ClientService.getAll();
            setClients(response.data);
            setFilteredClients(response.data);
        } catch (error) {
            console.error('Error loading clients', error);
        }
    };

    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await ClientService.create(newClient);
            setSelectedClient(response.data);
            setIsCreatingClient(false);
            setStep(2); // Move to next step
        } catch (error) {
            console.error('Error creating client', error);
        }
    };

    const handleCreateVehicle = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClient?.id) return;
        try {
            const response = await VehicleService.create(selectedClient.id, newVehicle);
            setSelectedVehicle(response.data);
            setIsCreatingVehicle(false);
            setStep(3); // Move to next step
        } catch (error) {
            console.error('Error creating vehicle', error);
        }
    };

    const handleCreateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVehicle?.id) return;
        try {
            await JobService.create(selectedVehicle.id, jobData);
            onJobCreated();
            onClose();
        } catch (error) {
            console.error('Error creating job', error);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Nuevo Trabajo</h2>
                        <div className="flex items-center space-x-2 text-sm mt-1">
                            <span className={`font-medium ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>1. Cliente</span>
                            <span className="text-gray-300">→</span>
                            <span className={`font-medium ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>2. Vehículo</span>
                            <span className="text-gray-300">→</span>
                            <span className={`font-medium ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>3. Detalles</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1">

                    {/* STEP 1: CLIENT SELECTION */}
                    {step === 1 && (
                        <div className="space-y-4">
                            {!isCreatingClient ? (
                                <>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type="text"
                                            placeholder="Buscar cliente por nombre o teléfono..."
                                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            autoFocus
                                        />
                                    </div>

                                    <div className="max-h-60 overflow-y-auto space-y-2">
                                        {filteredClients.map(client => (
                                            <div
                                                key={client.id}
                                                onClick={() => { setSelectedClient(client); setStep(2); }}
                                                className="flex items-center p-3 hover:bg-blue-50 rounded-lg cursor-pointer border border-transparent hover:border-blue-100 transition-all group"
                                            >
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold mr-3 group-hover:bg-blue-100 group-hover:text-blue-600">
                                                    {client.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">{client.name}</h4>
                                                    <p className="text-sm text-gray-500">{client.phone}</p>
                                                </div>
                                                <ArrowRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-blue-500" />
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => setIsCreatingClient(true)}
                                        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-medium hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center"
                                    >
                                        <Plus className="w-5 h-5 mr-2" />
                                        Crear Nuevo Cliente
                                    </button>
                                </>
                            ) : (
                                <form onSubmit={handleCreateClient} className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <h3 className="font-bold text-gray-800 mb-4">Datos del Nuevo Cliente</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                                            <input required type="text" className="w-full p-2 border rounded-lg" value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                                            <input type="text" className="w-full p-2 border rounded-lg" value={newClient.phone} onChange={e => setNewClient({ ...newClient, phone: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input type="email" className="w-full p-2 border rounded-lg" value={newClient.email} onChange={e => setNewClient({ ...newClient, email: e.target.value })} />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                                            <input type="text" className="w-full p-2 border rounded-lg" value={newClient.address} onChange={e => setNewClient({ ...newClient, address: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button type="button" onClick={() => setIsCreatingClient(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Guardar y Continuar</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* STEP 2: VEHICLE SELECTION */}
                    {step === 2 && selectedClient && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="bg-blue-50 p-3 rounded-lg flex items-center justify-between mb-4">
                                <div className="flex items-center">
                                    <User className="w-5 h-5 text-blue-600 mr-2" />
                                    <span className="font-medium text-blue-900">{selectedClient.name}</span>
                                </div>
                                <button onClick={() => setStep(1)} className="text-xs text-blue-600 hover:underline">Cambiar</button>
                            </div>

                            {!isCreatingVehicle ? (
                                <>
                                    <h3 className="font-bold text-gray-800 mb-2">Selecciona un Vehículo</h3>
                                    <div className="space-y-2">
                                        {selectedClient.vehicles && selectedClient.vehicles.length > 0 ? (
                                            selectedClient.vehicles.map(vehicle => (
                                                <div
                                                    key={vehicle.id}
                                                    onClick={() => { setSelectedVehicle(vehicle); setStep(3); }}
                                                    className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all"
                                                >
                                                    <Car className="w-10 h-10 text-gray-400 p-2 bg-gray-100 rounded-lg mr-3" />
                                                    <div>
                                                        <h4 className="font-bold text-gray-900">{vehicle.make} {vehicle.model} ({vehicle.year})</h4>
                                                        <p className="text-sm text-gray-500">{vehicle.plate} • {vehicle.color}</p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center text-gray-500 py-4">Este cliente no tiene vehículos registrados.</p>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => setIsCreatingVehicle(true)}
                                        className="w-full py-3 mt-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-medium hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center"
                                    >
                                        <Plus className="w-5 h-5 mr-2" />
                                        Registrar Nuevo Vehículo
                                    </button>
                                </>
                            ) : (
                                <form onSubmit={handleCreateVehicle} className="space-y-4">
                                    <h3 className="font-bold text-gray-800">Datos del Vehículo</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Marca</label>
                                            <select
                                                required
                                                className="w-full p-2 border rounded-lg bg-white"
                                                value={newVehicle.make}
                                                onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })}
                                            >
                                                <option value="">Seleccionar Marca</option>
                                                {vehicleMakes.map(make => (
                                                    <option key={make} value={make}>{make}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Modelo</label>
                                            <input required type="text" className="w-full p-2 border rounded-lg" value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Año</label>
                                            <input required type="number" className="w-full p-2 border rounded-lg" value={newVehicle.year} onChange={e => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                                            <input required type="text" className="w-full p-2 border rounded-lg" value={newVehicle.color} onChange={e => setNewVehicle({ ...newVehicle, color: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Placas</label>
                                            <input required type="text" className="w-full p-2 border rounded-lg" value={newVehicle.plate} onChange={e => setNewVehicle({ ...newVehicle, plate: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">VIN</label>
                                            <input type="text" className="w-full p-2 border rounded-lg" value={newVehicle.vin} onChange={e => setNewVehicle({ ...newVehicle, vin: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button type="button" onClick={() => setIsCreatingVehicle(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Guardar y Continuar</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* STEP 3: JOB DETAILS */}
                    {step === 3 && selectedVehicle && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex gap-2 mb-6">
                                <div className="bg-blue-50 p-2 rounded-lg flex items-center text-sm flex-1">
                                    <User className="w-4 h-4 text-blue-600 mr-2" />
                                    <span className="text-blue-900 truncate">{selectedClient?.name}</span>
                                </div>
                                <div className="bg-blue-50 p-2 rounded-lg flex items-center text-sm flex-1">
                                    <Car className="w-4 h-4 text-blue-600 mr-2" />
                                    <span className="text-blue-900 truncate">{selectedVehicle.make} {selectedVehicle.model}</span>
                                </div>
                            </div>

                            <form onSubmit={handleCreateJob} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del Trabajo</label>
                                    <textarea
                                        required
                                        rows={4}
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                        placeholder="Describe los daños o servicios a realizar..."
                                        value={jobData.description}
                                        onChange={e => setJobData({ ...jobData, description: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Costo Estimado ($)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-lg"
                                            placeholder="0.00"
                                            value={jobData.estimatedCost}
                                            onChange={e => setJobData({ ...jobData, estimatedCost: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Estimada de Entrega</label>
                                        <input
                                            type="datetime-local"
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={jobData.estimatedCompletionDate}
                                            onChange={e => setJobData({ ...jobData, estimatedCompletionDate: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-between items-center">
                                    <button
                                        type="button"
                                        onClick={() => setStep(2)}
                                        className="text-gray-500 hover:text-gray-700 flex items-center"
                                    >
                                        <ChevronLeft className="w-4 h-4 mr-1" />
                                        Atrás
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-600/20 transition-all transform active:scale-95 flex items-center"
                                    >
                                        <Check className="w-5 h-5 mr-2" />
                                        Confirmar Trabajo
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NewJobModal;
