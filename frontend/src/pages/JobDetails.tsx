import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JobService } from '../services/api';
import type { Job, JobItem } from '../services/api';
import { ArrowLeft, Plus, Trash2, Save, Printer, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Add type definition for jspdf-autotable
interface jsPDFWithAutoTable extends jsPDF {
    autoTable: (options: any) => jsPDF;
}

const JobDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<Job | null>(null);
    const [items, setItems] = useState<JobItem[]>([]);
    const [newItem, setNewItem] = useState<JobItem>({ description: '', quantity: 1, unitPrice: 0 });

    useEffect(() => {
        if (id) {
            loadJob(Number(id));
        }
    }, [id]);

    const loadJob = async (jobId: number) => {
        try {
            // We need an endpoint to get a single job. 
            // Currently api.ts doesn't have it, I'll need to add it.
            // Assuming JobService.getById exists for now, or I'll add it.
            const response = await JobService.getById(jobId);
            setJob(response.data);
            setItems(response.data.items || []);
        } catch (error) {
            console.error('Error loading job:', error);
        }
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

    const handleSaveBudget = async () => {
        if (!job || !job.id) return;
        try {
            // We need an endpoint to update the job with items.
            // I'll assume I can update the job or a specific endpoint for items.
            // For simplicity, let's assume updating the job updates the items.
            const updatedJob = { ...job, items };
            // I need to add an update method to JobService
            await JobService.update(job.id, updatedJob);
            alert('Presupuesto guardado correctamente');
        } catch (error) {
            console.error('Error saving budget:', error);
            alert('Error al guardar el presupuesto');
        }
    };

    const generatePDF = () => {
        if (!job) return;
        const doc = new jsPDF() as jsPDFWithAutoTable;

        // Header
        doc.setFontSize(20);
        doc.text('Taller de Laminado y Pintura', 14, 22);
        doc.setFontSize(12);
        doc.text('Presupuesto de Reparación', 14, 32);

        // Client Info
        doc.text(`Cliente: ${job.vehicle?.client?.name || 'N/A'}`, 14, 45);
        doc.text(`Vehículo: ${job.vehicle?.make} ${job.vehicle?.model} (${job.vehicle?.year})`, 14, 52);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 59);

        // Table
        const tableColumn = ["Descripción", "Cant.", "Precio Unit.", "Total"];
        const tableRows = items.map(item => [
            item.description,
            item.quantity.toString(),
            `$${item.unitPrice.toFixed(2)}`,
            `$${((item.total || 0)).toFixed(2)}`
        ]);

        doc.autoTable({
            startY: 65,
            head: [tableColumn],
            body: tableRows,
            foot: [['', '', 'Total:', `$${items.reduce((acc, item) => acc + (item.total || 0), 0).toFixed(2)}`]],
        });

        doc.save(`Presupuesto_${job.vehicle?.client?.name}_${job.id}.pdf`);
    };

    if (!job) return <div className="p-8">Cargando...</div>;

    const totalBudget = items.reduce((acc, item) => acc + (item.total || 0), 0);

    return (
        <div className="max-w-5xl mx-auto">
            <button onClick={() => navigate('/jobs')} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a Trabajos
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Detalle del Trabajo #{job.id}</h1>
                        <p className="text-gray-500">{job.vehicle?.make} {job.vehicle?.model} - {job.vehicle?.client?.name}</p>
                    </div>
                    <div className="flex space-x-3">
                        <button onClick={handleSaveBudget} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            <Save className="w-4 h-4 mr-2" />
                            Guardar
                        </button>
                        <button onClick={generatePDF} className="flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900">
                            <Printer className="w-4 h-4 mr-2" />
                            Imprimir PDF
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    <div className="flex items-center mb-6">
                        <FileText className="w-6 h-6 text-blue-600 mr-2" />
                        <h2 className="text-xl font-bold text-gray-800">Presupuesto / Conceptos</h2>
                    </div>

                    {/* Add Item Form */}
                    <div className="bg-gray-50 p-4 rounded-xl mb-6 flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded-lg"
                                placeholder="Ej. Pintura Facia Delantera"
                                value={newItem.description}
                                onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                            />
                        </div>
                        <div className="w-24">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cant.</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-lg"
                                min="1"
                                value={newItem.quantity}
                                onChange={e => setNewItem({ ...newItem, quantity: parseInt(e.target.value) })}
                            />
                        </div>
                        <div className="w-32">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Precio Unit.</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-lg"
                                min="0"
                                value={newItem.unitPrice}
                                onChange={e => setNewItem({ ...newItem, unitPrice: parseFloat(e.target.value) })}
                            />
                        </div>
                        <button
                            onClick={handleAddItem}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center h-[42px]"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Items Table */}
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-gray-500 border-b">
                                <th className="pb-3 font-medium">Descripción</th>
                                <th className="pb-3 font-medium w-24 text-center">Cant.</th>
                                <th className="pb-3 font-medium w-32 text-right">Precio Unit.</th>
                                <th className="pb-3 font-medium w-32 text-right">Total</th>
                                <th className="pb-3 w-16"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {items.map((item, index) => (
                                <tr key={index} className="group hover:bg-gray-50">
                                    <td className="py-3">{item.description}</td>
                                    <td className="py-3 text-center">{item.quantity}</td>
                                    <td className="py-3 text-right">${item.unitPrice.toFixed(2)}</td>
                                    <td className="py-3 text-right font-medium">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                                    <td className="py-3 text-right">
                                        <button onClick={() => handleDeleteItem(index)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {items.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-gray-400">
                                        No hay conceptos agregados al presupuesto
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t border-gray-200">
                                <td colSpan={3} className="pt-4 text-right font-bold text-gray-800">Total Presupuesto:</td>
                                <td className="pt-4 text-right font-bold text-blue-600 text-xl">${totalBudget.toFixed(2)}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default JobDetails;
