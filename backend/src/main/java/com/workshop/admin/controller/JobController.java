package com.workshop.admin.controller;

import com.workshop.admin.entity.Job;
import com.workshop.admin.entity.JobStatus;
import com.workshop.admin.entity.Vehicle;
import com.workshop.admin.repository.JobRepository;
import com.workshop.admin.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobController {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @GetMapping
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    @PostMapping("/vehicle/{vehicleId}")
    public ResponseEntity<Job> createJob(@PathVariable Long vehicleId, @RequestBody Job job) {
        return vehicleRepository.findById(vehicleId).map(vehicle -> {
            job.setVehicle(vehicle);
            if (job.getItems() != null) {
                job.getItems().forEach(item -> item.setJob(job));
            }
            return ResponseEntity.ok(jobRepository.save(job));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(@PathVariable Long id) {
        return jobRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Job> updateJob(@PathVariable Long id, @RequestBody Job jobDetails) {
        return jobRepository.findById(id).map(job -> {
            job.setDescription(jobDetails.getDescription());
            job.setEstimatedCost(jobDetails.getEstimatedCost());
            job.setEstimatedCompletionDate(jobDetails.getEstimatedCompletionDate());

            // Update items
            if (jobDetails.getItems() != null) {
                job.getItems().clear();
                jobDetails.getItems().forEach(item -> {
                    item.setJob(job);
                    job.getItems().add(item);
                });
            }

            return ResponseEntity.ok(jobRepository.save(job));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Job> updateJobStatus(@PathVariable Long id, @RequestBody JobStatus status) {
        return jobRepository.findById(id)
                .map(job -> {
                    job.setStatus(status);
                    return ResponseEntity.ok(jobRepository.save(job));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
