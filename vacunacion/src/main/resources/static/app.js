// CONFIGURACIÓN DE LA API
const API_BASE = `${window.location.protocol}//${window.location.host}/api`;
const ENDPOINTS = {
    mascotas: `${API_BASE}/mascotas`,
    vacunas: `${API_BASE}/vacunas`,
    vacunaciones: `${API_BASE}/vacunaciones`
};

// ESTADO GLOBAL DE LA APLICACIÓN
let appState = {
    currentSection: 'dashboard',
    mascotas: [],
    vacunas: [],
    vacunaciones: []
};

// AL INICIAR LA PÁGINA
document.addEventListener("DOMContentLoaded", () => {
    // Configurar Fecha Actual
    setCurrentDate();

    // Cargar Datos Iniciales de la API
    loadAllData();
});

// CONFIGURAR FECHA ACTUAL EN ESPAÑOL
function setCurrentDate() {
    const dateSpan = document.getElementById("current-date-span");
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    dateSpan.textContent = today.toLocaleDateString('es-ES', options);

    // Por defecto, establecer la fecha del modal de vacunación como la fecha de hoy
    const fechaInput = document.getElementById("vacunacion-fecha");
    if (fechaInput) {
        fechaInput.value = today.toISOString().split('T')[0];
    }
}

// CAMBIO DE PESTAÑA / SECCIÓN
function switchSection(sectionId, element) {
    appState.currentSection = sectionId;

    // Actualizar enlaces activos en la Sidebar
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    if (element) {
        element.classList.add("active");
    }

    // Cambiar la sección visible
    document.querySelectorAll(".app-section").forEach(sec => sec.classList.remove("active"));
    const targetSection = document.getElementById(`section-${sectionId}`);
    if (targetSection) {
        targetSection.classList.add("active");
    }

    // Cambiar el título y subtítulo de la cabecera
    const title = document.getElementById("main-section-title");
    const subtitle = document.getElementById("main-section-subtitle");

    switch (sectionId) {
        case 'dashboard':
            title.textContent = "Dashboard Clínico Canino";
            subtitle.textContent = "Panel general de salud y control preventivo para perros.";
            break;
        case 'mascotas':
            title.textContent = "Nuestros Pacientes";
            subtitle.textContent = "Gestiona la información clínica y edad de los caninos registrados.";
            break;
        case 'vacunas':
            title.textContent = "Vacunas Caninas";
            subtitle.textContent = "Catálogo de biológicos e inmunizaciones específicas para perros.";
            break;
        case 'vacunaciones':
            title.textContent = "Control de Inmunización";
            subtitle.textContent = "Registro clínico y control cronológico de vacunas aplicadas.";
            break;
    }

    // Recargar datos específicos
    loadAllData();
}

// CARGAR TODOS LOS DATOS DESDE EL BACKEND
async function loadAllData() {
    showLoadingSkeletons();

    try {
        const [resMascotas, resVacunas, resVacunaciones] = await Promise.all([
            fetch(ENDPOINTS.mascotas).then(r => r.json()),
            fetch(ENDPOINTS.vacunas).then(r => r.json()),
            fetch(ENDPOINTS.vacunaciones).then(r => r.json())
        ]);

        // Filtramos para asegurar compatibilidad (solo mostramos perros si hay otros, aunque por defecto todo se guardará como Perro)
        appState.mascotas = (resMascotas || []).filter(m => m.especie === 'Perro' || m.especie === 'Canino');
        appState.vacunas = resVacunas || [];
        appState.vacunaciones = (resVacunaciones || []).filter(rec => rec.mascota && (rec.mascota.especie === 'Perro' || rec.mascota.especie === 'Canino'));

        // Renderizar la UI con la información más reciente
        renderDashboard();
        renderMascotas();
        renderVacunas();
        renderVacunaciones();

        // Rellenar selectores dinámicos en los formularios
        populateDropdowns();

    } catch (error) {
        console.error("Error cargando los datos de la API:", error);
        showToast("Error de conexión con el servidor. Verifica que el backend esté ejecutándose.", "error");
    }
}

// MOSTRAR SKELETONS DE CARGA
function showLoadingSkeletons() {
    const grids = ['pets-grid', 'vaccines-grid'];
    grids.forEach(gridId => {
        const element = document.getElementById(gridId);
        if (element) {
            element.innerHTML = `
                <div class="data-card skeleton">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-text"></div>
                </div>
                <div class="data-card skeleton">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-text"></div>
                </div>
                <div class="data-card skeleton">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-text"></div>
                </div>
            `;
        }
    });
}

// RELLENAR SELECTORES DINÁMICOS
function populateDropdowns() {
    const petSelect = document.getElementById("vacunacion-mascota");
    const vaccineSelect = document.getElementById("vacunacion-vacuna");

    if (petSelect) {
        petSelect.innerHTML = '<option value="">Selecciona un perro...</option>';
        appState.mascotas.forEach(pet => {
            const opt = document.createElement("option");
            opt.value = pet.id;
            opt.textContent = `${pet.nombre} (${pet.raza || 'Sin Raza'} - ${pet.edad} ${pet.edad === 1 ? 'Año' : 'Años'})`;
            petSelect.appendChild(opt);
        });
    }

    if (vaccineSelect) {
        vaccineSelect.innerHTML = '<option value="">Selecciona una vacuna...</option>';
        appState.vacunas.forEach(vac => {
            const opt = document.createElement("option");
            opt.value = vac.id;
            opt.textContent = vac.nombre;
            vaccineSelect.appendChild(opt);
        });
    }
}

// OBTENER ETAPA DE VIDA CANINA POR EDAD
function getCanineLifeStage(edad) {
    if (edad <= 1) {
        return { label: 'Cachorro 🐾', class: 'puppy' };
    } else if (edad > 1 && edad <= 7) {
        return { label: 'Adulto 🐕', class: 'adult' };
    } else {
        return { label: 'Senior 🦮', class: 'senior' };
    }
}

// =================================================================
// RENDERIZADORES DE UI
// =================================================================

// 1. DASHBOARD
function renderDashboard() {
    // Actualizar valores de widgets de estadísticas
    document.getElementById("stat-pets").textContent = appState.mascotas.length;
    document.getElementById("stat-vaccines").textContent = appState.vacunas.length;
    document.getElementById("stat-records").textContent = appState.vacunaciones.length;

    // Actividad Reciente (Últimas 4 inmunizaciones)
    const listElement = document.getElementById("dashboard-activity-list");
    if (!listElement) return;

    if (appState.vacunaciones.length === 0) {
        listElement.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <h4>No hay actividades recientes</h4>
                <p>Comienza registrando la vacunación de un canino.</p>
            </div>
        `;
    } else {
        // Ordenar por fecha descendente
        const recent = [...appState.vacunaciones]
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
            .slice(0, 4);

        listElement.innerHTML = recent.map(rec => {
            const mascota = rec.mascota || { nombre: "Canino", raza: "Criollo", edad: 2 };
            const vacuna = rec.vacuna || { nombre: "Vacuna Canina" };
            const stage = getCanineLifeStage(mascota.edad);
            const emoji = stage.class === 'puppy' ? '🐾' : (stage.class === 'adult' ? '🐕' : '🦮');

            return `
                <div class="activity-item">
                    <div class="activity-avatar">${emoji}</div>
                    <div class="activity-details">
                        <div class="activity-title">
                            <strong>${mascota.nombre}</strong> (${mascota.raza}) recibió <strong>${vacuna.nombre}</strong>
                        </div>
                        <div class="activity-meta">Aplicada por ${rec.veterinario || 'Veterinario'} el ${formatDate(rec.fecha)}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Calcular Gráfico de Distribución por Edad (Ciclo Canino)
    calculateLifeStageDistribution();
}

// CÁLCULO DE GRÁFICO DE DISTRIBUCIÓN POR EDAD
function calculateLifeStageDistribution() {
    const total = appState.mascotas.length;
    if (total === 0) {
        updateBar('puppy', 0);
        updateBar('adult', 0);
        updateBar('senior', 0);
        return;
    }

    let puppyCount = 0;
    let adultCount = 0;
    let seniorCount = 0;

    appState.mascotas.forEach(pet => {
        const stage = getCanineLifeStage(pet.edad);
        if (stage.class === 'puppy') puppyCount++;
        else if (stage.class === 'adult') adultCount++;
        else if (stage.class === 'senior') seniorCount++;
    });

    updateBar('puppy', Math.round((puppyCount / total) * 100));
    updateBar('adult', Math.round((adultCount / total) * 100));
    updateBar('senior', Math.round((seniorCount / total) * 100));
}

function updateBar(id, percentage) {
    const label = document.getElementById(`pct-${id}`);
    const bar = document.getElementById(`bar-${id}`);
    if (label && bar) {
        label.textContent = `${percentage}%`;
        bar.style.width = `${percentage}%`;
    }
}

// 2. PACIENTES CANINOS
function renderMascotas(filterList = null) {
    const grid = document.getElementById("pets-grid");
    if (!grid) return;

    const list = filterList || appState.mascotas;

    if (list.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <!-- Icono de Tristeza / Búsqueda vacía -->
                <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                <h4>No se encontraron caninos</h4>
                <p>Registra tu primer paciente perruno para iniciar la gestión.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = list.map(pet => {
        const stage = getCanineLifeStage(pet.edad);
        const emoji = stage.class === 'puppy' ? '🐾' : (stage.class === 'adult' ? '🐕' : '🦮');

        return `
            <div class="data-card ${stage.class}">
                <div class="card-header-main">
                    <div class="card-title-group">
                        <h3>${pet.nombre}</h3>
                        <span class="badge badge-${stage.class}">${stage.label}</span>
                    </div>
                    <div class="card-avatar-species">${emoji}</div>
                </div>
                <div class="card-body-details">
                    <div class="detail-row">
                        <span>Raza Canina:</span>
                        <span>${pet.raza || 'Criollo'}</span>
                    </div>
                    <div class="detail-row">
                        <span>Edad:</span>
                        <span>${pet.edad} ${pet.edad === 1 ? 'año' : 'años'}</span>
                    </div>
                </div>
                <div class="card-actions-wrapper">
                    <button class="btn btn-outline btn-icon-only" onclick="editMascota(${pet.id})" title="Editar datos">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="btn btn-danger btn-icon-only" onclick="deleteMascota(${pet.id})" title="Eliminar de la clínica">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 3. VACUNAS
function renderVacunas(filterList = null) {
    const grid = document.getElementById("vaccines-grid");
    if (!grid) return;

    const list = filterList || appState.vacunas;

    if (list.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.25-1.5 3.25 0 4.5s3.25 1.5 4.5 0l11-11c1.5-1.25 1.5-3.25 0-4.5s-3.25-1.5-4.5 0z"/><path d="M11 7l4 4"/></svg>
                <h4>No se encontraron vacunas</h4>
                <p>No hay vacunas registradas que coincidan con la búsqueda.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = list.map(vac => {
        return `
            <div class="data-card" style="border-left: 5px solid var(--primary);">
                <div class="card-header-main">
                    <div class="card-title-group" style="width: 100%">
                        <h3 style="color: var(--primary);">${vac.nombre}</h3>
                        <span class="card-subtitle">ID de Cartilla: #${vac.id}</span>
                    </div>
                </div>
                <div class="card-body-details" style="margin-top: 0.5rem; flex-grow: 1;">
                    <p style="font-size: 0.875rem; line-height: 1.4; color: var(--text-muted);">
                        ${vac.descripcion || 'Sin descripción o especificación de dosis de refuerzo.'}
                    </p>
                </div>
                <div class="card-actions-wrapper">
                    <button class="btn btn-outline btn-icon-only" onclick="editVacuna(${vac.id})" title="Editar vacuna">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="btn btn-danger btn-icon-only" onclick="deleteVacuna(${vac.id})" title="Eliminar vacuna">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 4. VACUNACIONES (HISTORIAL CLÍNICO CANINO)
function renderVacunaciones(filterList = null) {
    const tableBody = document.getElementById("records-table-body");
    if (!tableBody) return;

    const list = filterList || appState.vacunaciones;

    if (list.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 0;">
                    <div class="empty-state" style="border: none; border-radius: 0;">
                        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        <h4>No hay registro clínico de inmunizaciones</h4>
                        <p>Aplica una vacuna a un paciente canino para iniciar el historial.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = list.map(rec => {
        const mascota = rec.mascota || { nombre: "Eliminado", raza: "Criollo", edad: 2 };
        const vacuna = rec.vacuna || { nombre: "Vacuna" };

        return `
            <tr>
                <td><strong>${mascota.nombre}</strong></td>
                <td><span class="badge badge-adulto" style="background-color: #faf9f6; color: var(--text-main); border: 1px solid var(--border-color);">${mascota.raza || 'Criollo'}</span></td>
                <td><span style="color: var(--primary); font-weight: 700;">${vacuna.nombre}</span></td>
                <td>${formatDate(rec.fecha)}</td>
                <td>${rec.veterinario || 'Dr. Martín Ortiz'}</td>
                <td style="text-align: right;">
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                        <button class="btn btn-outline btn-icon-only" onclick="editVacunacion(${rec.id})" title="Editar registro">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="btn btn-danger btn-icon-only" onclick="deleteVacunacion(${rec.id})" title="Eliminar registro">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// =================================================================
// CONTROLADORES DE BÚSQUEDA Y FILTRADO (CLIENT-SIDE RÁPIDO)
// =================================================================

function filterPets() {
    const searchVal = document.getElementById("search-pets").value.toLowerCase();
    const stageVal = document.getElementById("filter-pets-stage").value;

    const filtered = appState.mascotas.filter(pet => {
        const matchesSearch = pet.nombre.toLowerCase().includes(searchVal) ||
            (pet.raza && pet.raza.toLowerCase().includes(searchVal));

        const stage = getCanineLifeStage(pet.edad);
        const matchesStage = stageVal === "" ||
            (stageVal === "Cachorro" && stage.class === "puppy") ||
            (stageVal === "Adulto" && stage.class === "adult") ||
            (stageVal === "Senior" && stage.class === "senior");

        return matchesSearch && matchesStage;
    });

    renderMascotas(filtered);
}

function filterVaccines() {
    const searchVal = document.getElementById("search-vaccines").value.toLowerCase();

    const filtered = appState.vacunas.filter(vac => {
        const matchesName = vac.nombre.toLowerCase().includes(searchVal);
        const matchesDesc = vac.descripcion && vac.descripcion.toLowerCase().includes(searchVal);
        return matchesName || matchesDesc;
    });

    renderVacunas(filtered);
}

function filterRecords() {
    const searchVal = document.getElementById("search-records").value.toLowerCase();

    const filtered = appState.vacunaciones.filter(rec => {
        const petName = rec.mascota ? rec.mascota.nombre.toLowerCase() : "";
        const petBreed = rec.mascota && rec.mascota.raza ? rec.mascota.raza.toLowerCase() : "";
        const vaccineName = rec.vacuna ? rec.vacuna.nombre.toLowerCase() : "";
        const vetName = rec.veterinario ? rec.veterinario.toLowerCase() : "";

        return petName.includes(searchVal) ||
            petBreed.includes(searchVal) ||
            vaccineName.includes(searchVal) ||
            vetName.includes(searchVal);
    });

    renderVacunaciones(filtered);
}

// =================================================================
// CRUD DE PACIENTES CANINOS
// =================================================================

async function saveMascota(event) {
    event.preventDefault();

    const id = document.getElementById("mascota-id").value;
    const petData = {
        nombre: document.getElementById("mascota-nombre").value,
        especie: "Perro", // Se fuerza Perro para compatibilidad del backend
        edad: parseInt(document.getElementById("mascota-edad").value, 10),
        raza: document.getElementById("mascota-raza").value
    };

    const url = id ? `${ENDPOINTS.mascotas}/${id}` : ENDPOINTS.mascotas;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(petData)
        });

        if (response.ok) {
            showToast(id ? "¡Datos de paciente actualizados!" : "¡Nuevo paciente canino registrado!", "success");
            closeModal('modal-mascota');
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al guardar la información del perro.", "error");
    }
}

function editMascota(id) {
    const pet = appState.mascotas.find(m => m.id === id);
    if (!pet) return;

    document.getElementById("modal-mascota-title").textContent = "Modificar Datos de Canino";
    document.getElementById("mascota-id").value = pet.id;
    document.getElementById("mascota-nombre").value = pet.nombre;
    document.getElementById("mascota-edad").value = pet.edad;
    document.getElementById("mascota-raza").value = pet.raza || '';

    openModal('modal-mascota');
}

async function deleteMascota(id) {
    if (!confirm("¿Deseas dar de baja a este paciente canino? Se removerá del panel clínico de forma permanente.")) {
        return;
    }

    try {
        const response = await fetch(`${ENDPOINTS.mascotas}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast("Paciente removido del panel clínico.", "success");
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al intentar eliminar la ficha del paciente.", "error");
    }
}

// =================================================================
// CRUD DE VACUNAS
// =================================================================

async function saveVacuna(event) {
    event.preventDefault();

    const id = document.getElementById("vacuna-id").value;
    const vacunaData = {
        nombre: document.getElementById("vacuna-nombre").value,
        descripcion: document.getElementById("vacuna-descripcion").value
    };

    const url = id ? `${ENDPOINTS.vacunas}/${id}` : ENDPOINTS.vacunas;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(vacunaData)
        });

        if (response.ok) {
            showToast(id ? "¡Datos de vacuna actualizados!" : "¡Vacuna agregada a la cartilla canina!", "success");
            closeModal('modal-vacuna');
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al registrar la vacuna.", "error");
    }
}

function editVacuna(id) {
    const vac = appState.vacunas.find(v => v.id === id);
    if (!vac) return;

    document.getElementById("modal-vacuna-title").textContent = "Modificar Vacuna";
    document.getElementById("vacuna-id").value = vac.id;
    document.getElementById("vacuna-nombre").value = vac.nombre;
    document.getElementById("vacuna-descripcion").value = vac.descripcion || '';

    openModal('modal-vacuna');
}

async function deleteVacuna(id) {
    if (!confirm("¿Deseas descontinuar esta vacuna del inventario?")) {
        return;
    }

    try {
        const response = await fetch(`${ENDPOINTS.vacunas}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast("Vacuna descontinuada correctamente.", "success");
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al intentar remover la vacuna.", "error");
    }
}

// =================================================================
// CRUD DE VACUNACIONES
// =================================================================

async function saveVacunacion(event) {
    event.preventDefault();

    const id = document.getElementById("vacunacion-id").value;
    const mascotaId = document.getElementById("vacunacion-mascota").value;
    const vacunaId = document.getElementById("vacunacion-vacuna").value;

    const recordData = {
        fecha: convertirFecha(document.getElementById("vacunacion-fecha").value),
        veterinario: document.getElementById("vacunacion-veterinario").value,
        mascota: { id: parseInt(mascotaId, 10) },
        vacuna: { id: parseInt(vacunaId, 10) }
    };

    const url = id ? `${ENDPOINTS.vacunaciones}/${id}` : ENDPOINTS.vacunaciones;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recordData)
        });

        if (response.ok) {
            showToast(id ? "¡Registro clínico de vacunación actualizado!" : "¡Inmunización guardada en el historial canino!", "success");
            closeModal('modal-vacunacion');
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al registrar la inmunización canina.", "error");
    }
}

function editVacunacion(id) {
    const rec = appState.vacunaciones.find(r => r.id === id);
    if (!rec) return;

    document.getElementById("modal-vacunacion-title").textContent = "Modificar Registro de Inmunización";
    document.getElementById("vacunacion-id").value = rec.id;
    document.getElementById("vacunacion-mascota").value = rec.mascota ? rec.mascota.id : '';
    document.getElementById("vacunacion-vacuna").value = rec.vacuna ? rec.vacuna.id : '';
    document.getElementById("vacunacion-fecha").value = rec.fecha;
    document.getElementById("vacunacion-veterinario").value = rec.veterinario || '';

    openModal('modal-vacunacion');
}

async function deleteVacunacion(id) {
    if (!confirm("¿Deseas eliminar este registro de vacunación del expediente canino?")) {
        return;
    }

    try {
        const response = await fetch(`${ENDPOINTS.vacunaciones}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast("Inmunización eliminada con éxito del expediente.", "success");
            loadAllData();
        } else {
            throw new Error();
        }
    } catch (e) {
        showToast("Error al eliminar el registro de vacunación.", "error");
    }
}

// =================================================================
// AYUDANTES DE MODALES Y COMPLEMENTOS
// =================================================================

function openModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) {
        overlay.classList.add("active");
    }
}

function closeModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) {
        overlay.classList.remove("active");

        // Limpiar el formulario asociado si aplica
        const form = overlay.querySelector("form");
        if (form) {
            form.reset();
            const idInput = form.querySelector("input[type='hidden']");
            if (idInput) idInput.value = '';
        }

        // Restaurar títulos por defecto
        if (modalId === 'modal-mascota') {
            document.getElementById("modal-mascota-title").textContent = "Registrar Paciente Canino";
        } else if (modalId === 'modal-vacuna') {
            document.getElementById("modal-vacuna-title").textContent = "Registrar Nueva Vacuna";
        } else if (modalId === 'modal-vacunacion') {
            document.getElementById("modal-vacunacion-title").textContent = "Registrar Inmunización Canina";
            // Restablecer la fecha de hoy
            const today = new Date().toISOString().split('T')[0];
            document.getElementById("vacunacion-fecha").value = today;
        }
    }
}

// BOTÓN AÑADIR GLOBAL (ABRE EL MODAL CORRECTO EN FUNCIÓN DEL CONTEXTO)
function openGlobalAddModal() {
    if (appState.currentSection === 'mascotas') {
        openModal('modal-mascota');
    } else if (appState.currentSection === 'vacunas') {
        openModal('modal-vacuna');
    } else {
        // En Dashboard o Historial, abrimos la aplicación de vacuna
        // Verificamos si hay mascotas y vacunas primero
        if (appState.mascotas.length === 0) {
            showToast("Debes registrar al menos un paciente canino primero.", "error");
            switchSection('mascotas');
            openModal('modal-mascota');
            return;
        }
        if (appState.vacunas.length === 0) {
            showToast("Debes dar de alta al menos una vacuna canina primero.", "error");
            switchSection('vacunas');
            openModal('modal-vacuna');
            return;
        }
        openModal('modal-vacunacion');
    }
}

// TRADUCTOR Y FORMATEADOR DE FECHAS (YYYY-MM-DD -> DD/MM/YYYY)
function formatDate(dateString) {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
}

// SISTEMA PREMIUM DE TOAST ALERTS
function showToast(message, type = "success") {

    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    toast.innerHTML = `
      <span class="toast-message">${message}</span>
   `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("fade-out");
        toast.addEventListener("animationend", () => {
            toast.remove();
        });
    }, 4000);
}
function convertirFecha(fecha) {
    if (!fecha) return null;

    if (fecha.includes("-")) {
        return fecha;
    }

    const [dia, mes, anio] = fecha.split("/");
    return `${anio}-${mes}-${dia}`;
}
