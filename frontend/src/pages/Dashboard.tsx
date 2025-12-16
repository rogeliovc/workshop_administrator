import React, { useState, useEffect } from 'react';
import { PlusCircle, Users, Car, Wrench, Clock, FileText } from 'lucide-react';
import NewJobModal from '../components/NewJobModal';
import QuoteModal from '../components/QuoteModal';
import { DashboardService } from '../services/api';
import type { DashboardStats } from '../services/api';

const Dashboard = () => {
    const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
    const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
    const [stats, setStats] = useState<DashboardStats>({
        totalClients: 0,
        totalVehicles: 0,
        activeJobs: 0,
        pendingJobs: 0
    });

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await DashboardService.getStats();
            setStats(response.data);
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Panel de Control</h1>
                    <p className="text-gray-500 mt-1">Bienvenido al sistema de administración</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setIsQuoteModalOpen(true)}
                        className="bg-white text-blue-600 border border-blue-200 px-6 py-3 rounded-xl hover:bg-blue-50 transition-all flex items-center font-medium"
                    >
                        <FileText className="w-5 h-5 mr-2" />
                        Nueva Cotización
                    </button>
                    <button
                        onClick={() => setIsNewJobModalOpen(true)}
                        className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center font-medium"
                    >
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Nuevo Trabajo
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-blue-50 rounded-xl mr-4">
                        <Wrench className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Trabajos Activos</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.activeJobs}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-green-50 rounded-xl mr-4">
                        <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Clientes</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.totalClients}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-purple-50 rounded-xl mr-4">
                        <Car className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Vehículos</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.totalVehicles}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 bg-orange-50 rounded-xl mr-4">
                        <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Pendientes</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.pendingJobs}</h3>
                    </div>
                </div>
            </div>

            {/* Recent Activity Placeholder */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Actividad Reciente</h3>
                <div className="text-center py-10 text-gray-400">
                    <p>No hay actividad reciente para mostrar</p>
                </div>
            </div>

            <NewJobModal
                isOpen={isNewJobModalOpen}
                onClose={() => setIsNewJobModalOpen(false)}
                onJobCreated={() => {
                    loadStats();
                }}
            />

            <QuoteModal
                isOpen={isQuoteModalOpen}
                onClose={() => setIsQuoteModalOpen(false)}
                onJobCreated={() => {
                    loadStats();
                }}
            />
        </div>
    );
};

export default Dashboard;
