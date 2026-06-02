package com.vacunacion.mascotas.Repository;

import com.vacunacion.mascotas.Model.Mascota;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MascotaRepository extends JpaRepository<Mascota, Long> {
}