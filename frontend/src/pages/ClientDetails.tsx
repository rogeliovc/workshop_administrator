import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ClientService, VehicleService } from '../services/api';
import type { Client, Vehicle } from '../services/api';
import { Plus, Car, Calendar, Hash, ArrowLeft } from 'lucide-react';

const ClientDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [client, setClient] = useState<Client | null>(null);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newVehicle, setNewVehicle] = useState<Vehicle>({
        make: '',
        model: '',
        year: new Date().getFullYear(),
        color: '',
        vin: '',
        plate: ''
    });

    useEffect(() => {
        if (id) {
            loadClientData(Number(id));
        }
    }, [id]);

    const loadClientData = async (clientId: number) => {
        try {
            const clientRes = await ClientService.getById(clientId);
            setClient(clientRes.data);
            // Assuming the backend returns vehicles inside the client object or we fetch them separately
            // For now, let's assume the client object has the list, or we fetch if needed.
            // Based on our Entity, Client has @OneToMany vehicles.
            if (clientRes.data.vehicles) {
                setVehicles(clientRes.data.vehicles);
            }
        } catch (error) {
            console.error('Error loading client data:', error);
        }
    };

    const handleAddVehicle = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            await VehicleService.create(Number(id), newVehicle);
            setIsModalOpen(false);
            setNewVehicle({ make: '', model: '', year: new Date().getFullYear(), color: '', vin: '', plate: '' });
            loadClientData(Number(id)); // Reload to see new vehicle
        } catch (error) {
            console.error('Error adding vehicle:', error);
        }
    };

    if (!client) return <div className="p-8">Cargando...</div>;

    return (
        <div>
            <button onClick={() => navigate('/clients')} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a Clientes
            </button>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">{client.name}</h2>
                <div className="text-gray-600 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <p>📞 {client.phone}</p>
                    <p>📧 {client.email}</p>
                    <p>📍 {client.address}</p>
                </div>
            </div>

            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Vehículos</h3>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-indigo-700 transition-colors"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Agregar Vehículo
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vehicles.map((vehicle) => (
                    <div key={vehicle.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-indigo-100 p-3 rounded-full">
                                <Car className="w-6 h-6 text-indigo-600" />
                            </div>
                            <span className="text-sm font-medium bg-gray-100 px-2 py-1 rounded text-gray-600">
                                {vehicle.year}
                            </span>
                        </div>
                        <h4 className="text-xl font-bold text-gray-900">{vehicle.make} {vehicle.model}</h4>
                        <p className="text-gray-500 mb-4">{vehicle.color}</p>

                        <div className="space-y-2 text-sm text-gray-600 border-t pt-4">
                            <div className="flex justify-between">
                                <span className="flex items-center"><Hash className="w-4 h-4 mr-1" /> Placas:</span>
                                <span className="font-medium">{vehicle.plate}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="flex items-center"><Hash className="w-4 h-4 mr-1" /> VIN:</span>
                                <span className="font-mono">{vehicle.vin}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Add Vehicle */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold mb-4">Agregar Vehículo</h3>
                        <form onSubmit={handleAddVehicle} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Marca</label>
                                    <input type="text" required className="mt-1 block w-full border rounded-md p-2"
                                        value={newVehicle.make} onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Modelo</label>
                                    <input type="text" required className="mt-1 block w-full border rounded-md p-2"
                                        value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Año</label>
                                    <input type="number" required className="mt-1 block w-full border rounded-md p-2"
                                        value={newVehicle.year} onChange={e => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Color</label>
                                    <input type="text" required className="mt-1 block w-full border rounded-md p-2"
                                        value={newVehicle.color} onChange={e => setNewVehicle({ ...newVehicle, color: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Placas</label>
                                <input type="text" required className="mt-1 block w-full border rounded-md p-2"
                                    value={newVehicle.plate} onChange={e => setNewVehicle({ ...newVehicle, plate: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">VIN (Serie)</label>
                                <input type="text" className="mt-1 block w-full border rounded-md p-2"
                                    value={newVehicle.vin} onChange={e => setNewVehicle({ ...newVehicle, vin: e.target.value })} />
                            </div>

                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientDetails;
