package com.vacunacion.mascotas.Repository;

import com.vacunacion.mascotas.Model.Vacuna;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VacunaRepository extends JpaRepository<Vacuna, Long> {
}