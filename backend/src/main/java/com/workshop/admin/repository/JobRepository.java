package com.workshop.admin.repository;

import com.workshop.admin.entity.Job;
import com.workshop.admin.entity.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByVehicleId(Long vehicleId);

    List<Job> findByStatus(JobStatus status);

    long countByStatus(JobStatus status);

    long countByStatusNot(JobStatus status);
}
