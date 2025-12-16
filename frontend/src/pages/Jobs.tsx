import React, { useState, useEffect } from 'react';
import { JobService } from '../services/api';
import type { Job } from '../services/api';
import { Search, Filter, Calendar, Car, User, DollarSign, Clock, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import NewJobModal from '../components/NewJobModal';

import { useNavigate } from 'react-router-dom';

const Jobs = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);

    useEffect(() => {
        loadJobs();
    }, []);

    useEffect(() => {
        let results = jobs;

        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            results = results.filter(job =>
                job.description.toLowerCase().includes(lowerTerm) ||
                job.vehicle?.make.toLowerCase().includes(lowerTerm) ||
                job.vehicle?.model.toLowerCase().includes(lowerTerm) ||
                job.vehicle?.plate.toLowerCase().includes(lowerTerm) ||
                job.vehicle?.client?.name.toLowerCase().includes(lowerTerm)
            );
        }

        if (statusFilter !== 'ALL') {
            results = results.filter(job => job.status === statusFilter);
        }

        setFilteredJobs(results);
    }, [searchTerm, statusFilter, jobs]);

    const loadJobs = async () => {
        try {
            const response = await JobService.getAll();
            setJobs(response.data);
            setFilteredJobs(response.data);
        } catch (error) {
            console.error('Error loading jobs:', error);
        }
    };

    const handleStatusChange = async (jobId: number, newStatus: string) => {
        try {
            await JobService.updateStatus(jobId, newStatus);
            loadJobs(); // Reload to refresh data
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'BODYWORK': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'PAINT_PREP': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'PAINTING': return 'bg-pink-100 text-pink-800 border-pink-200';
            case 'POLISHING': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'FINISHED': return 'bg-green-100 text-green-800 border-green-200';
            case 'DELIVERED': return 'bg-gray-100 text-gray-800 border-gray-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PENDING': return 'Pendiente';
            case 'BODYWORK': return 'Hojalatería';
            case 'PAINT_PREP': return 'Prep. Pintura';
            case 'PAINTING': return 'Pintura';
            case 'POLISHING': return 'Pulido';
            case 'FINISHED': return 'Terminado';
            case 'DELIVERED': return 'Entregado';
            default: return status;
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Trabajos</h1>
                    <p className="text-gray-500 mt-1">Gestiona el flujo de trabajo del taller</p>
                </div>
                <button
                    onClick={() => setIsNewJobModalOpen(true)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center font-medium"
                >
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Nuevo Trabajo
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Buscar por cliente, vehículo, placas..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    <Filter className="w-5 h-5 text-gray-400" />
                    <select
                        className="p-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">Todos los Estados</option>
                        <option value="PENDING">Pendiente</option>
                        <option value="BODYWORK">Hojalatería</option>
                        <option value="PAINT_PREP">Prep. Pintura</option>
                        <option value="PAINTING">Pintura</option>
                        <option value="POLISHING">Pulido</option>
                        <option value="FINISHED">Terminado</option>
                        <option value="DELIVERED">Entregado</option>
                    </select>
                </div>
            </div>

            {/* Jobs List */}
            <div className="space-y-4">
                {filteredJobs.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Wrench className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No se encontraron trabajos</h3>
                        <p className="text-gray-500 mt-1">Intenta ajustar los filtros de búsqueda</p>
                    </div>
                ) : (
                    filteredJobs.map((job) => (
                        <div key={job.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6">
                            {/* Status Stripe */}
                            <div className={`w-2 md:w-2 self-stretch rounded-full ${getStatusColor(job.status).split(' ')[0]}`}></div>

                            <div className="flex-1">
                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 mb-2 md:mb-0">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(job.status)}`}>
                                            {getStatusLabel(job.status)}
                                        </span>
                                        <span className="text-xs text-gray-400 flex items-center">
                                            <Calendar className="w-3 h-3 mr-1" />
                                            {new Date(job.createdAt || '').toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="text-lg font-bold text-gray-900 flex items-center">
                                        <DollarSign className="w-5 h-5 text-gray-400" />
                                        {job.estimatedCost.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-gray-800 mb-2">{job.description}</h3>

                                {job.estimatedCompletionDate && (
                                    <div className="flex items-center text-sm text-orange-600 mb-3 bg-orange-50 w-fit px-3 py-1 rounded-lg">
                                        <Clock className="w-4 h-4 mr-2" />
                                        Entrega Estimada: {new Date(job.estimatedCompletionDate).toLocaleString()}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                                        <Car className="w-5 h-5 mr-3 text-blue-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">{job.vehicle?.make} {job.vehicle?.model} ({job.vehicle?.year})</p>
                                            <p className="text-xs text-gray-500">{job.vehicle?.plate} • {job.vehicle?.color}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                                        <User className="w-5 h-5 mr-3 text-blue-500" />
                                        <div>
                                            <p className="font-medium text-gray-900">{job.vehicle?.client?.name}</p>
                                            <p className="text-xs text-gray-500">{job.vehicle?.client?.phone}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col justify-center gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 min-w-[200px]">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Cambiar Estado</p>
                                <select
                                    className="w-full p-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={job.status}
                                    onChange={(e) => job.id && handleStatusChange(job.id, e.target.value)}
                                >
                                    <option value="PENDING">Pendiente</option>
                                    <option value="BODYWORK">Hojalatería</option>
                                    <option value="PAINT_PREP">Prep. Pintura</option>
                                    <option value="PAINTING">Pintura</option>
                                    <option value="POLISHING">Pulido</option>
                                    <option value="FINISHED">Terminado</option>
                                    <option value="DELIVERED">Entregado</option>
                                </select>

                                <button
                                    onClick={() => navigate(`/jobs/${job.id}`)}
                                    className="mt-2 w-full py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                                >
                                    Ver Detalles <ArrowRight className="w-4 h-4 ml-1" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <NewJobModal
                isOpen={isNewJobModalOpen}
                onClose={() => setIsNewJobModalOpen(false)}
                onJobCreated={() => {
                    loadJobs();
                }}
            />
        </div>
    );
};

import { PlusCircle, Wrench } from 'lucide-react'; // Added missing import

export default Jobs;
