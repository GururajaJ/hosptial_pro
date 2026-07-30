package com.hospital.appointmentservice.controller;

import com.hospital.appointmentservice.client.DoctorClient;
import com.hospital.appointmentservice.client.PatientClient;
import com.hospital.appointmentservice.dto.DoctorDto;
import com.hospital.appointmentservice.dto.PatientDto;
import com.hospital.appointmentservice.model.Appointment;
import com.hospital.appointmentservice.repository.AppointmentRepository;
import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final PatientClient patientClient;
    private final DoctorClient doctorClient;

    public AppointmentController(AppointmentRepository appointmentRepository,
                                 PatientClient patientClient,
                                 DoctorClient doctorClient) {
        this.appointmentRepository = appointmentRepository;
        this.patientClient = patientClient;
        this.doctorClient = doctorClient;
    }

    // Book Appointment
    @PostMapping
    public ResponseEntity<String> bookAppointment(@RequestBody Appointment appointment) {
        try {
            // 1. Verify Patient Exists
            PatientDto patient = patientClient.getPatientById(appointment.getPatientId());
            if (patient == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Patient not found!");
            }

            // 2. Verify Doctor Exists
            DoctorDto doctor = doctorClient.getDoctorById(appointment.getDoctorId());
            if (doctor == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Doctor not found!");
            }

            // 3. Save Appointment if both exist
            appointment.setStatus("BOOKED");
            Appointment saved = appointmentRepository.save(appointment);
            return ResponseEntity.ok("Appointment booked successfully! ID: " + saved.getId());

        } catch (FeignException.NotFound e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Patient or Doctor does not exist!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Booking failed: " + e.getMessage());
        }
    }

    // View All Appointments
    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(appointmentRepository.findAll());
    }

    // Cancel Appointment
    @DeleteMapping("/{id}")
    public ResponseEntity<String> cancelAppointment(@PathVariable Long id) {
        Optional<Appointment> optionalAppointment = appointmentRepository.findById(id);
        if (optionalAppointment.isPresent()) {
            Appointment appointment = optionalAppointment.get();
            appointment.setStatus("CANCELLED");
            appointmentRepository.save(appointment);
            return ResponseEntity.ok("Appointment cancelled successfully!");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Appointment not found!");
        }
    }
}
