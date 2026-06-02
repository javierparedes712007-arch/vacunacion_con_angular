package com.vacunacion.mascotas.Controller;

import com.vacunacion.mascotas.Model.Mascota;
import com.vacunacion.mascotas.Model.Vacuna;
import com.vacunacion.mascotas.Model.Vacunacion;
import com.vacunacion.mascotas.Repository.MascotaRepository;
import com.vacunacion.mascotas.Repository.VacunaRepository;
import com.vacunacion.mascotas.Repository.VacunacionRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/vacunaciones")
public class VacunacionController {

    private final VacunacionRepository repository;
    private final MascotaRepository mascotaRepository;
    private final VacunaRepository vacunaRepository;

    public VacunacionController(
            VacunacionRepository repository,
            MascotaRepository mascotaRepository,
            VacunaRepository vacunaRepository) {
        this.repository = repository;
        this.mascotaRepository = mascotaRepository;
        this.vacunaRepository = vacunaRepository;
    }

    @GetMapping
    public List<Vacunacion> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Vacunacion buscar(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }

    @PostMapping
    public Vacunacion guardar(@RequestBody Vacunacion vacunacion) {

        Mascota mascota = mascotaRepository.findById(vacunacion.getMascota().getId())
                .orElseThrow(() -> new RuntimeException("Mascota no encontrada"));

        Vacuna vacuna = vacunaRepository.findById(vacunacion.getVacuna().getId())
                .orElseThrow(() -> new RuntimeException("Vacuna no encontrada"));

        vacunacion.setMascota(mascota);
        vacunacion.setVacuna(vacuna);

        return repository.save(vacunacion);
    }

    @PutMapping("/{id}")
    public Vacunacion actualizar(@PathVariable Long id, @RequestBody Vacunacion vacunacion) {

        Vacunacion existente = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vacunación no encontrada"));

        Mascota mascota = mascotaRepository.findById(vacunacion.getMascota().getId())
                .orElseThrow(() -> new RuntimeException("Mascota no encontrada"));

        Vacuna vacuna = vacunaRepository.findById(vacunacion.getVacuna().getId())
                .orElseThrow(() -> new RuntimeException("Vacuna no encontrada"));

        existente.setFecha(vacunacion.getFecha());
        existente.setVeterinario(vacunacion.getVeterinario());
        existente.setMascota(mascota);
        existente.setVacuna(vacuna);

        return repository.save(existente);
    }

    @DeleteMapping("/{id}")
    public String eliminar(@PathVariable Long id) {
        repository.deleteById(id);
        return "Vacunación eliminada correctamente";
    }
}