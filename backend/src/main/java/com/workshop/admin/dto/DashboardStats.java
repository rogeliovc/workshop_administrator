package com.workshop.admin.dto;

public class DashboardStats {
    private long totalClients;
    private long totalVehicles;
    private long activeJobs;
    private long pendingJobs;

    public DashboardStats(long totalClients, long totalVehicles, long activeJobs, long pendingJobs) {
        this.totalClients = totalClients;
        this.totalVehicles = totalVehicles;
        this.activeJobs = activeJobs;
        this.pendingJobs = pendingJobs;
    }

    public long getTotalClients() {
        return totalClients;
    }

    public void setTotalClients(long totalClients) {
        this.totalClients = totalClients;
    }

    public long getTotalVehicles() {
        return totalVehicles;
    }

    public void setTotalVehicles(long totalVehicles) {
        this.totalVehicles = totalVehicles;
    }

    public long getActiveJobs() {
        return activeJobs;
    }

    public void setActiveJobs(long activeJobs) {
        this.activeJobs = activeJobs;
    }

    public long getPendingJobs() {
        return pendingJobs;
    }

    public void setPendingJobs(long pendingJobs) {
        this.pendingJobs = pendingJobs;
    }
}
