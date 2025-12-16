import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface Client {
    id?: number;
    name: string;
    phone: string;
    email: string;
    address: string;
    vehicles?: Vehicle[];
}

export interface Vehicle {
    id?: number;
    make: string;
    model: string;
    year: number;
    color: string;
    vin: string;
    plate: string;
    client?: Client;
}

export interface Job {
    id?: number;
    status: 'PENDING' | 'BODYWORK' | 'PAINT_PREP' | 'PAINTING' | 'POLISHING' | 'FINISHED' | 'DELIVERED';
    description: string;
    estimatedCost: number;
    createdAt?: string;
    estimatedCompletionDate?: string;
    vehicle?: Vehicle;
    items?: JobItem[];
}

export interface JobItem {
    id?: number;
    description: string;
    quantity: number;
    unitPrice: number;
    total?: number;
}

export const ClientService = {
    getAll: () => api.get<Client[]>('/clients'),
    create: (client: Client) => api.post<Client>('/clients', client),
    getById: (id: number) => api.get<Client>(`/clients/${id}`),
    update: (id: number, client: Client) => api.put<Client>(`/clients/${id}`, client),
    delete: (id: number) => api.delete<void>(`/clients/${id}`),
};

export const VehicleService = {
    getAll: () => api.get<Vehicle[]>('/vehicles'),
    create: (clientId: number, vehicle: Vehicle) => api.post<Vehicle>(`/vehicles/client/${clientId}`, vehicle),
};

export const JobService = {
    getAll: () => api.get<Job[]>('/jobs'),
    getById: (id: number) => api.get<Job>(`/jobs/${id}`),
    create: (vehicleId: number, job: Job) => api.post<Job>(`/jobs/vehicle/${vehicleId}`, job),
    update: (id: number, job: Job) => api.put<Job>(`/jobs/${id}`, job),
    updateStatus: (id: number, status: string) => api.patch<Job>(`/jobs/${id}/status`, JSON.stringify(status)),
};
export interface DashboardStats {
    totalClients: number;
    totalVehicles: number;
    activeJobs: number;
    pendingJobs: number;
}

export const DashboardService = {
    getStats: () => api.get<DashboardStats>('/dashboard/stats'),
};
