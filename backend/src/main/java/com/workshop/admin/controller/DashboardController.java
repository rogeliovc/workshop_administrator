package com.workshop.admin.controller;

import com.workshop.admin.dto.DashboardStats;
import com.workshop.admin.entity.JobStatus;
import com.workshop.admin.repository.ClientRepository;
import com.workshop.admin.repository.JobRepository;
import com.workshop.admin.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private JobRepository jobRepository;

    @GetMapping("/stats")
    public DashboardStats getStats() {
        long totalClients = clientRepository.count();
        long totalVehicles = vehicleRepository.count();
        long activeJobs = jobRepository.countByStatusNot(JobStatus.DELIVERED); // Assuming DELIVERED means
                                                                               // closed/archived
        long pendingJobs = jobRepository.countByStatus(JobStatus.PENDING);

        return new DashboardStats(totalClients, totalVehicles, activeJobs, pendingJobs);
    }
}
