package com.vacunacion.mascotas.Repository;

import com.vacunacion.mascotas.Model.Vacunacion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VacunacionRepository extends JpaRepository<Vacunacion, Long> {

    void deleteByMascotaId(Long mascotaId);

    void deleteByVacunaId(Long vacunaId);
}