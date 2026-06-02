package com.vacunacion.mascotas.Controller;

import com.vacunacion.mascotas.Model.Mascota;
import com.vacunacion.mascotas.Repository.MascotaRepository;
import com.vacunacion.mascotas.Repository.VacunacionRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/mascotas")
public class MascotaController {

    private final MascotaRepository repository;
    private final VacunacionRepository vacunacionRepository;

    public MascotaController(MascotaRepository repository,
            VacunacionRepository vacunacionRepository) {
        this.repository = repository;
        this.vacunacionRepository = vacunacionRepository;
    }

    @GetMapping
    public List<Mascota> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Mascota buscar(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }

    @PostMapping
    public Mascota guardar(@RequestBody Mascota mascota) {
        return repository.save(mascota);
    }

    @PutMapping("/{id}")
    public Mascota actualizar(@PathVariable Long id, @RequestBody Mascota mascota) {
        Mascota m = repository.findById(id).orElse(null);

        if (m != null) {
            m.setNombre(mascota.getNombre());
            m.setEspecie(mascota.getEspecie());
            m.setRaza(mascota.getRaza());
            m.setEdad(mascota.getEdad());
            return repository.save(m);
        }

        return null;
    }

    @Transactional
    @DeleteMapping("/{id}")
    public String eliminar(@PathVariable Long id) {
        vacunacionRepository.deleteByMascotaId(id);
        repository.deleteById(id);
        return "Mascota eliminada correctamente";
    }
}