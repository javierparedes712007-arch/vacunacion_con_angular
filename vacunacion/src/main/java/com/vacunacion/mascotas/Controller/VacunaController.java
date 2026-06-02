package com.vacunacion.mascotas.Controller;

import com.vacunacion.mascotas.Model.Vacuna;
import com.vacunacion.mascotas.Repository.VacunaRepository;
import com.vacunacion.mascotas.Repository.VacunacionRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/vacunas")
public class VacunaController {

    private final VacunaRepository repository;
    private final VacunacionRepository vacunacionRepository;

    public VacunaController(VacunaRepository repository,
            VacunacionRepository vacunacionRepository) {
        this.repository = repository;
        this.vacunacionRepository = vacunacionRepository;
    }

    @GetMapping
    public List<Vacuna> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Vacuna buscar(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }

    @PostMapping
    public Vacuna guardar(@RequestBody Vacuna vacuna) {
        return repository.save(vacuna);
    }

    @PutMapping("/{id}")
    public Vacuna actualizar(@PathVariable Long id, @RequestBody Vacuna vacuna) {
        Vacuna v = repository.findById(id).orElse(null);

        if (v != null) {
            v.setNombre(vacuna.getNombre());
            v.setDescripcion(vacuna.getDescripcion());
            return repository.save(v);
        }

        return null;
    }

    @Transactional
    @DeleteMapping("/{id}")
    public String eliminar(@PathVariable Long id) {
        vacunacionRepository.deleteByVacunaId(id);
        repository.deleteById(id);
        return "Vacuna eliminada correctamente";
    }
}