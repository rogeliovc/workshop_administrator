import React, { useEffect, useState } from 'react';
import { ClientService } from '../services/api';
import type { Client } from '../services/api';
import { Plus, Phone, Mail, MapPin, Search, User, Edit2, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const Clients = () => {
    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formData, setFormData] = useState<Client>({ name: '', phone: '', email: '', address: '' });
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        loadClients();
    }, []);

    useEffect(() => {
        const results = clients.filter(client =>
            client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.phone.includes(searchTerm)
        );
        setFilteredClients(results);
    }, [searchTerm, clients]);

    // Clear success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const loadClients = async () => {
        try {
            const response = await ClientService.getAll();
            setClients(response.data);
            setFilteredClients(response.data);
            setError(null);
        } catch (error) {
            console.error('Error loading clients:', error);
            setError('Error al cargar clientes. Asegúrate de que el backend esté corriendo.');
        }
    };

    const handleOpenModal = (client?: Client) => {
        if (client) {
            setEditingClient(client);
            setFormData(client);
        } else {
            setEditingClient(null);
            setFormData({ name: '', phone: '', email: '', address: '' });
        }
        setIsModalOpen(true);
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.preventDefault(); // Prevent navigation
        if (window.confirm('¿Estás seguro de que deseas eliminar este cliente?')) {
            try {
                await ClientService.delete(id);
                setSuccessMessage('Cliente eliminado correctamente');
                loadClients();
            } catch (error) {
                console.error('Error deleting client:', error);
                setError('Error al eliminar el cliente');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingClient && editingClient.id) {
                await ClientService.update(editingClient.id, formData);
                setSuccessMessage('Cliente actualizado correctamente');
            } else {
                await ClientService.create(formData);
                setSuccessMessage('Cliente creado correctamente');
            }
            setIsModalOpen(false);
            loadClients();
        } catch (error) {
            console.error('Error saving client:', error);
            setError('Error al guardar el cliente');
        }
    };

    // Helper to generate initials
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    // Helper for random pastel color based on name
    const getAvatarColor = (name: string) => {
        const colors = ['bg-red-100 text-red-600', 'bg-green-100 text-green-600', 'bg-blue-100 text-blue-600', 'bg-yellow-100 text-yellow-600', 'bg-purple-100 text-purple-600', 'bg-pink-100 text-pink-600'];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">Clientes</h2>
                    <p className="text-gray-500 mt-1">Gestiona tu cartera de clientes</p>
                </div>

                <div className="flex w-full md:w-auto gap-4">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar cliente..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Nuevo
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r mb-6 shadow-sm flex justify-between items-center" role="alert">
                    <div>
                        <p className="font-medium">Error</p>
                        <p className="text-sm">{error}</p>
                    </div>
                    <button onClick={() => setError(null)}><X className="w-5 h-5" /></button>
                </div>
            )}

            {successMessage && (
                <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-r mb-6 shadow-sm flex justify-between items-center" role="alert">
                    <div>
                        <p className="font-medium">Éxito</p>
                        <p className="text-sm">{successMessage}</p>
                    </div>
                    <button onClick={() => setSuccessMessage(null)}><X className="w-5 h-5" /></button>
                </div>
            )}

            {filteredClients.length === 0 && !error ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No se encontraron clientes</h3>
                    <p className="text-gray-500 mt-1">
                        {searchTerm ? 'Intenta con otra búsqueda' : 'Comienza agregando tu primer cliente'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredClients.map((client) => (
                        <Link key={client.id} to={`/clients/${client.id}`} className="block group">
                            <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all duration-300 relative overflow-hidden h-full flex flex-col">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full -mr-4 -mt-4 opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="flex items-center mb-4 relative">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold mr-4 ${getAvatarColor(client.name)}`}>
                                        {getInitials(client.name)}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{client.name}</h3>
                                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Cliente</p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-0 top-0">
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleOpenModal(client);
                                            }}
                                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                            title="Editar"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={(e) => client.id && handleDelete(e, client.id)}
                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-3 text-gray-600 relative flex-1">
                                    <div className="flex items-center p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                        <Phone className="w-4 h-4 mr-3 text-gray-400" />
                                        <span className="text-sm">{client.phone}</span>
                                    </div>
                                    <div className="flex items-center p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                        <Mail className="w-4 h-4 mr-3 text-gray-400" />
                                        <span className="text-sm truncate">{client.email}</span>
                                    </div>
                                    <div className="flex items-center p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                        <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                                        <span className="text-sm truncate">{client.address}</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all scale-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">
                                {editingClient ? 'Editar Cliente' : 'Nuevo Cliente'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ej. Juan Pérez"
                                    className="w-full rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                                <input
                                    type="text"
                                    placeholder="Ej. 555-123-4567"
                                    className="w-full rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    className="w-full rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                                <input
                                    type="text"
                                    placeholder="Calle, Número, Colonia"
                                    className="w-full rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium shadow-lg shadow-blue-600/20 transition-all active:scale-95"
                                >
                                    {editingClient ? 'Actualizar' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Clients;
