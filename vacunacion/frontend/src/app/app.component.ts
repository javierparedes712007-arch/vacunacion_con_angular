import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {

  api = 'http://localhost:8080/api';

  vista = 'dashboard';
  error = '';

  mascotas: any[] = [];
  vacunas: any[] = [];
  vacunaciones: any[] = [];

  mascota: any = { nombre: '', especie: 'Perro', raza: '', edad: null };
  vacuna: any = { nombre: '', descripcion: '' };
  vacunacion: any = { mascotaId: '', vacunaId: '', fecha: '', veterinario: '' };

  editandoMascotaId: number | null = null;
  editandoVacunaId: number | null = null;
  editandoVacunacionId: number | null = null;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.cargarTodo();
  }

  cambiarVista(vista: string) {
    this.vista = vista;
  }

  cargarTodo() {
    this.error = '';

    this.http.get<any[]>(`${this.api}/mascotas`).subscribe({
      next: data => this.mascotas = data,
      error: err => {
        console.error(err);
        this.error = 'No se pudieron cargar las mascotas.';
      }
    });

    this.http.get<any[]>(`${this.api}/vacunas`).subscribe({
      next: data => this.vacunas = data,
      error: err => {
        console.error(err);
        this.error = 'No se pudieron cargar las vacunas.';
      }
    });

    this.http.get<any[]>(`${this.api}/vacunaciones`).subscribe({
      next: data => this.vacunaciones = data,
      error: err => {
        console.error(err);
        this.error = 'No se pudieron cargar las vacunaciones.';
      }
    });
  }

  guardarMascota() {
    if (this.editandoMascotaId) {
      this.http.put(`${this.api}/mascotas/${this.editandoMascotaId}`, this.mascota).subscribe({
        next: () => {
          this.limpiarMascota();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al editar mascota');
        }
      });
    } else {
      this.http.post(`${this.api}/mascotas`, this.mascota).subscribe({
        next: () => {
          this.limpiarMascota();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al guardar mascota');
        }
      });
    }
  }

  editarMascota(m: any) {
    this.editandoMascotaId = m.id;
    this.mascota = {
      nombre: m.nombre,
      especie: m.especie,
      raza: m.raza,
      edad: m.edad
    };
    this.vista = 'mascotas';
  }

  eliminarMascota(id: number) {
    if (!confirm('¿Eliminar mascota y sus vacunaciones?')) return;

    const relacionadas = this.vacunaciones.filter(v => v.mascota?.id === id);

    let borradas = 0;

    if (relacionadas.length === 0) {
      this.http.delete(`${this.api}/mascotas/${id}`, { responseType: 'text' }).subscribe({
        next: () => {
          alert('Mascota eliminada');
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al eliminar mascota');
        }
      });
      return;
    }

    relacionadas.forEach(v => {
      this.http.delete(`${this.api}/vacunaciones/${v.id}`, { responseType: 'text' }).subscribe({
        next: () => {
          borradas++;

          if (borradas === relacionadas.length) {
            this.http.delete(`${this.api}/mascotas/${id}`, { responseType: 'text' }).subscribe({
              next: () => {
                alert('Mascota eliminada');
                this.cargarTodo();
              },
              error: err => {
                console.error(err);
                alert('Error al eliminar mascota');
              }
            });
          }
        },
        error: err => {
          console.error(err);
          alert('Error al eliminar vacunaciones de la mascota');
        }
      });
    });
  }

  limpiarMascota() {
    this.editandoMascotaId = null;
    this.mascota = { nombre: '', especie: 'Perro', raza: '', edad: null };
  }

  guardarVacuna() {
    if (this.editandoVacunaId) {
      this.http.put(`${this.api}/vacunas/${this.editandoVacunaId}`, this.vacuna).subscribe({
        next: () => {
          this.limpiarVacuna();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al editar vacuna');
        }
      });
    } else {
      this.http.post(`${this.api}/vacunas`, this.vacuna).subscribe({
        next: () => {
          this.limpiarVacuna();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al guardar vacuna');
        }
      });
    }
  }

  editarVacuna(v: any) {
    this.editandoVacunaId = v.id;
    this.vacuna = {
      nombre: v.nombre,
      descripcion: v.descripcion
    };
    this.vista = 'vacunas';
  }

  eliminarVacuna(id: number) {
    if (!confirm('¿Eliminar vacuna y sus vacunaciones?')) return;

    const relacionadas = this.vacunaciones.filter(v => v.vacuna?.id === id);

    let borradas = 0;

    if (relacionadas.length === 0) {
      this.http.delete(`${this.api}/vacunas/${id}`, { responseType: 'text' }).subscribe({
        next: () => {
          alert('Vacuna eliminada');
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al eliminar vacuna');
        }
      });
      return;
    }

    relacionadas.forEach(v => {
      this.http.delete(`${this.api}/vacunaciones/${v.id}`, { responseType: 'text' }).subscribe({
        next: () => {
          borradas++;

          if (borradas === relacionadas.length) {
            this.http.delete(`${this.api}/vacunas/${id}`, { responseType: 'text' }).subscribe({
              next: () => {
                alert('Vacuna eliminada');
                this.cargarTodo();
              },
              error: err => {
                console.error(err);
                alert('Error al eliminar vacuna');
              }
            });
          }
        },
        error: err => {
          console.error(err);
          alert('Error al eliminar vacunaciones de la vacuna');
        }
      });
    });
  }

  limpiarVacuna() {
    this.editandoVacunaId = null;
    this.vacuna = { nombre: '', descripcion: '' };
  }

  guardarVacunacion() {
    const data = {
      fecha: this.vacunacion.fecha,
      veterinario: this.vacunacion.veterinario,
      mascota: { id: Number(this.vacunacion.mascotaId) },
      vacuna: { id: Number(this.vacunacion.vacunaId) }
    };

    if (this.editandoVacunacionId) {
      this.http.put(`${this.api}/vacunaciones/${this.editandoVacunacionId}`, data).subscribe({
        next: () => {
          this.limpiarVacunacion();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al editar vacunación');
        }
      });
    } else {
      this.http.post(`${this.api}/vacunaciones`, data).subscribe({
        next: () => {
          this.limpiarVacunacion();
          this.cargarTodo();
        },
        error: err => {
          console.error(err);
          alert('Error al guardar vacunación');
        }
      });
    }
  }

  editarVacunacion(r: any) {
    this.editandoVacunacionId = r.id;
    this.vacunacion = {
      mascotaId: r.mascota?.id || '',
      vacunaId: r.vacuna?.id || '',
      fecha: r.fecha,
      veterinario: r.veterinario
    };
    this.vista = 'vacunaciones';
  }

  eliminarVacunacion(id: number) {
    if (!confirm('¿Eliminar vacunación?')) return;

    this.http.delete(`${this.api}/vacunaciones/${id}`, { responseType: 'text' }).subscribe({
      next: () => {
        alert('Vacunación eliminada');
        this.cargarTodo();
      },
      error: err => {
        console.error(err);
        alert('Error al eliminar vacunación');
      }
    });
  }
  limpiarVacunacion() {
    this.editandoVacunacionId = null;
    this.vacunacion = { mascotaId: '', vacunaId: '', fecha: '', veterinario: '' };
  }
}