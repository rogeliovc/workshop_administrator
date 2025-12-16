import React, { useState, useEffect } from 'react';
import { X, Plus, Printer, Save, Trash2, FileText } from 'lucide-react';
import { ClientService, VehicleService, JobService } from '../services/api';
import type { JobItem, Client } from '../services/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Add type definition for jspdf-autotable
interface jsPDFWithAutoTable extends jsPDF {
    autoTable: (options: any) => jsPDF;
}

interface QuoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onJobCreated: () => void;
}

const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose, onJobCreated }) => {
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [vehicleMake, setVehicleMake] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [vehicleYear, setVehicleYear] = useState(new Date().getFullYear());
    const [items, setItems] = useState<JobItem[]>([]);
    const [newItem, setNewItem] = useState<JobItem>({ description: '', quantity: 1, unitPrice: 0 });
    const [isSaving, setIsSaving] = useState(false);

    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showClientList, setShowClientList] = useState(false);

    const vehicleMakes = [
        "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler", "Dodge", "Fiat", "Ford",
        "GMC", "Honda", "Hyundai", "Infiniti", "Jaguar", "Jeep", "Kia", "Land Rover", "Lexus", "Lincoln",
        "Mazda", "Mercedes-Benz", "Mini", "Mitsubishi", "Nissan", "Porsche", "Ram", "Subaru", "Tesla",
        "Toyota", "Volkswagen", "Volvo"
    ];

    useEffect(() => {
        if (isOpen) {
            loadClients();
        }
    }, [isOpen]);

    useEffect(() => {
        if (searchTerm && !selectedClient) {
            const results = clients.filter(client =>
                client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.phone.includes(searchTerm)
            );
            setFilteredClients(results);
            setShowClientList(true);
        } else {
            setShowClientList(false);
        }
    }, [searchTerm, clients, selectedClient]);

    const loadClients = async () => {
        try {
            const response = await ClientService.getAll();
            setClients(response.data);
        } catch (error) {
            console.error('Error loading clients', error);
        }
    };

    const handleSelectClient = (client: Client) => {
        setSelectedClient(client);
        setClientName(client.name);
        setClientPhone(client.phone);
        setSearchTerm(client.name);
        setShowClientList(false);
    };

    const handleClearClient = () => {
        setSelectedClient(null);
        setClientName('');
        setClientPhone('');
        setSearchTerm('');
    };

    const handleAddItem = () => {
        if (!newItem.description || newItem.unitPrice <= 0) return;
        setItems([...items, { ...newItem, total: newItem.quantity * newItem.unitPrice }]);
        setNewItem({ description: '', quantity: 1, unitPrice: 0 });
    };

    const handleDeleteItem = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
    };

    const totalBudget = items.reduce((acc, item) => acc + (item.total || 0), 0);

    const generatePDF = () => {
        const doc = new jsPDF() as jsPDFWithAutoTable;

        // Header
        doc.setFontSize(20);
        doc.text('Taller de Laminado y Pintura', 14, 22);
        doc.setFontSize(12);
        doc.text('Presupuesto de Reparación', 14, 32);

        // Client Info
        doc.text(`Cliente: ${clientName || 'N/A'}`, 14, 45);
        doc.text(`Teléfono: ${clientPhone || 'N/A'}`, 14, 52);
        doc.text(`Vehículo: ${vehicleMake} ${vehicleModel} (${vehicleYear})`, 14, 59);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 66);

        // Table
        const tableColumn = ["Descripción", "Cant.", "Precio Unit.", "Total"];
        const tableRows = items.map(item => [
            item.description,
            item.quantity.toString(),
            `$${item.unitPrice.toFixed(2)}`,
            `$${((item.total || 0)).toFixed(2)}`
        ]);

        doc.autoTable({
            startY: 72,
            head: [tableColumn],
            body: tableRows,
            foot: [['', '', 'Total:', `$${totalBudget.toFixed(2)}`]],
        });

        doc.save(`Presupuesto_${clientName || 'Cliente'}.pdf`);
    };

    const handleCreateJob = async () => {
        if (!clientName || !vehicleMake || !vehicleModel) {
            alert('Por favor complete la información del cliente y vehículo.');
            return;
        }

        setIsSaving(true);
        try {
            let clientId;

            if (selectedClient) {
                clientId = selectedClient.id;
            } else {
                // Create new client
                const clientRes = await ClientService.create({
                    name: clientName,
                    phone: clientPhone,
                    email: '',
                    address: ''
                });
                clientId = clientRes.data.id;
            }

            if (!clientId) throw new Error("Failed to get client ID");

            // 2. Create Vehicle
            const vehicleRes = await VehicleService.create(clientId, {
                make: vehicleMake,
                model: vehicleModel,
                year: vehicleYear,
                color: 'N/A', // Default
                vin: '',
                plate: 'N/A' // Default
            });
            const vehicleId = vehicleRes.data.id;

            if (!vehicleId) throw new Error("Failed to create vehicle");

            // 3. Create Job with Items
            await JobService.create(vehicleId, {
                description: 'Trabajo generado desde Cotización',
                estimatedCost: totalBudget,
                status: 'PENDING',
                items: items
            });

            onJobCreated();
            onClose();
            alert('Trabajo creado exitosamente!');
        } catch (error) {
            console.error('Error creating job from quote:', error);
            alert('Error al crear el trabajo. Por favor intente de nuevo.');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <FileText className="w-6 h-6 mr-2 text-blue-600" />
                            Nueva Cotización
                        </h2>
                        <p className="text-sm text-gray-500">Genera un presupuesto rápido</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {/* Client Info */}
                        <div className="bg-blue-50 p-4 rounded-xl relative">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-bold text-blue-900">Datos del Cliente</h3>
                                {selectedClient && (
                                    <button onClick={handleClearClient} className="text-xs text-blue-600 hover:underline">
                                        Limpiar / Nuevo
                                    </button>
                                )}
                            </div>

                            <div className="space-y-3">
                                <div className="relative">
                                    <label className="block text-xs font-medium text-blue-800 mb-1">Nombre / Buscar</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={selectedClient ? clientName : searchTerm}
                                        onChange={e => {
                                            if (selectedClient) return;
                                            setSearchTerm(e.target.value);
                                            setClientName(e.target.value);
                                        }}
                                        placeholder="Buscar o escribir nombre..."
                                        disabled={!!selectedClient}
                                        autoComplete="off"
                                    />

                                    {/* Client Search Results */}
                                    {showClientList && filteredClients.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 z-10 max-h-40 overflow-y-auto">
                                            {filteredClients.map(client => (
                                                <div
                                                    key={client.id}
                                                    onClick={() => handleSelectClient(client)}
                                                    className="p-2 hover:bg-blue-50 cursor-pointer text-sm"
                                                >
                                                    <div className="font-bold text-gray-800">{client.name}</div>
                                                    <div className="text-xs text-gray-500">{client.phone}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-blue-800 mb-1">Teléfono</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={clientPhone}
                                        onChange={e => setClientPhone(e.target.value)}
                                        placeholder="555-000-0000"
                                        disabled={!!selectedClient}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Vehicle Info */}
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <h3 className="font-bold text-gray-800 mb-3">Datos del Vehículo</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Marca</label>
                                    <select
                                        className="w-full p-2 border border-gray-200 rounded-lg bg-white"
                                        value={vehicleMake}
                                        onChange={e => setVehicleMake(e.target.value)}
                                    >
                                        <option value="">Seleccionar...</option>
                                        {vehicleMakes.map(make => (
                                            <option key={make} value={make}>{make}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Modelo</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-gray-200 rounded-lg"
                                        value={vehicleModel}
                                        onChange={e => setVehicleModel(e.target.value)}
                                        placeholder="Ej. Civic"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Año</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 border border-gray-200 rounded-lg"
                                        value={vehicleYear}
                                        onChange={e => setVehicleYear(parseInt(e.target.value))}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Items Section */}
                    <div className="mb-6">
                        <h3 className="font-bold text-gray-800 mb-3">Conceptos del Presupuesto</h3>

                        {/* Add Item Form */}
                        <div className="flex gap-3 mb-4 items-end bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Descripción</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border border-gray-200 rounded-lg"
                                    placeholder="Ej. Pintura Puerta"
                                    value={newItem.description}
                                    onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                                />
                            </div>
                            <div className="w-20">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Cant.</label>
                                <input
                                    type="number"
                                    className="w-full p-2 border border-gray-200 rounded-lg"
                                    min="1"
                                    value={newItem.quantity}
                                    onChange={e => setNewItem({ ...newItem, quantity: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="w-28">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Precio</label>
                                <input
                                    type="number"
                                    className="w-full p-2 border border-gray-200 rounded-lg"
                                    min="0"
                                    value={newItem.unitPrice}
                                    onChange={e => setNewItem({ ...newItem, unitPrice: parseFloat(e.target.value) })}
                                />
                            </div>
                            <button
                                onClick={handleAddItem}
                                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center h-[42px]"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Items List */}
                        <div className="border rounded-xl overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-gray-500">
                                    <tr>
                                        <th className="px-4 py-3 text-left">Descripción</th>
                                        <th className="px-4 py-3 text-center">Cant.</th>
                                        <th className="px-4 py-3 text-right">Precio</th>
                                        <th className="px-4 py-3 text-right">Total</th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {items.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">{item.description}</td>
                                            <td className="px-4 py-3 text-center">{item.quantity}</td>
                                            <td className="px-4 py-3 text-right">${item.unitPrice.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-right font-medium">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                                            <td className="px-4 py-3 text-right">
                                                <button onClick={() => handleDeleteItem(index)} className="text-red-400 hover:text-red-600">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {items.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                                                Agrega conceptos para generar el presupuesto
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="bg-gray-50">
                                    <tr>
                                        <td colSpan={3} className="px-4 py-3 text-right font-bold text-gray-800">Total:</td>
                                        <td className="px-4 py-3 text-right font-bold text-blue-600 text-lg">${totalBudget.toFixed(2)}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
                    <button
                        onClick={generatePDF}
                        disabled={items.length === 0}
                        className="flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Printer className="w-4 h-4 mr-2" />
                        Imprimir PDF
                    </button>
                    <div className="flex space-x-3">
                        <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                            Cancelar
                        </button>
                        <button
                            onClick={handleCreateJob}
                            disabled={items.length === 0 || isSaving}
                            className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-600/20"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSaving ? 'Guardando...' : 'Convertir a Trabajo'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuoteModal;
