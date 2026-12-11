// Estructura de Secciones y Grados del Colegio Adventista Libertad
const GRADOS_POR_SECCION = {
  Preescolar: ['Prejardín', 'Jardín', 'Transición'],
  Primaria: ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'],
  Bachillerato: ['Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Once']
};

// Datos iniciales de demostración para la presentación
const DATOS_INICIALES = [
  {
    id: 1,
    nombre: 'Valeria Sofía Méndez',
    tipoDoc: 'RC',
    numDoc: '1095842110',
    seccion: 'Preescolar',
    grado: 'Transición',
    eps: 'Sanitas',
    acudiente: 'Carolina Méndez',
    telefono: '316 442 8890',
    correo: 'carolina.m@gmail.com',
    documentos: [
      'Documento de Identidad',
      'Certificado de Notas',
      'Paz y Salvo',
      'Certificado Médico / Vacunas',
      'Contrato Educativo Firmado'
    ],
    fecha: '2026-12-10'
  },
  {
    id: 2,
    nombre: 'Mateo Alejandro Rojas',
    tipoDoc: 'TI',
    numDoc: '1098741236',
    seccion: 'Primaria',
    grado: 'Cuarto',
    eps: 'Sura',
    acudiente: 'Carlos Andrés Rojas',
    telefono: '300 789 4512',
    correo: 'crojas@correo.com',
    documentos: [
      'Documento de Identidad',
      'Certificado de Notas',
      'Paz y Salvo',
      'Certificado Médico / Vacunas',
      'Contrato Educativo Firmado'
    ],
    fecha: '2026-12-10'
  },
  {
    id: 3,
    nombre: 'Juan Sebastián Gómez',
    tipoDoc: 'TI',
    numDoc: '1097456321',
    seccion: 'Bachillerato',
    grado: 'Décimo',
    eps: 'Nueva EPS',
    acudiente: 'Sandra Milena Díaz',
    telefono: '318 221 9034',
    correo: 'sandra.diaz@hotmail.com',
    documentos: [
      'Documento de Identidad',
      'Certificado de Notas',
      'Contrato Educativo Firmado'
    ],
    fecha: '2026-12-11'
  }
];

let estudiantes = JSON.parse(localStorage.getItem('matriculas_cal')) || DATOS_INICIALES;

// Referencias al DOM
const welcomeScreen = document.getElementById('welcome-screen');
const mainApp = document.getElementById('main-app');
const btnEnter = document.getElementById('btn-enter');
const btnExit = document.getElementById('btn-exit');

const sectionSelect = document.getElementById('section-select');
const gradeSelect = document.getElementById('grade-select');
const enrollmentForm = document.getElementById('enrollment-form');
const studentsTbody = document.getElementById('students-tbody');
const searchInput = document.getElementById('search-input');
const filterSection = document.getElementById('filter-section');

const receiptModal = document.getElementById('receipt-modal');
const receiptBody = document.getElementById('receipt-body');
const closeModal = document.getElementById('close-modal');
const btnCloseFooter = document.getElementById('btn-close-footer');

// Navegación Pantalla Inicial <-> Sistema
btnEnter.addEventListener('click', () => {
  welcomeScreen.classList.add('hidden');
  mainApp.classList.remove('hidden');
  renderizarTodo();
});

btnExit.addEventListener('click', () => {
  mainApp.classList.add('hidden');
  welcomeScreen.classList.remove('hidden');
});

// Selector dinámico: Sección -> Grados
sectionSelect.addEventListener('change', () => {
  const seccion = sectionSelect.value;
  gradeSelect.innerHTML = '<option value="">-- Seleccione Grado --</option>';

  if (seccion && GRADOS_POR_SECCION[seccion]) {
    gradeSelect.disabled = false;
    GRADOS_POR_SECCION[seccion].forEach(grado => {
      const option = document.createElement('option');
      option.value = grado;
      option.textContent = grado;
      gradeSelect.appendChild(option);
    });
  } else {
    gradeSelect.disabled = true;
    gradeSelect.innerHTML = '<option value="">-- Primero elija sección --</option>';
  }
});

// Guardar nueva matrícula
enrollmentForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const docsSeleccionados = Array.from(document.querySelectorAll('.doc-check:checked'))
    .map(cb => cb.value);

  const nuevoEstudiante = {
    id: Date.now(),
    nombre: document.getElementById('student-name').value.trim(),
    tipoDoc: document.getElementById('doc-type').value,
    numDoc: document.getElementById('doc-number').value.trim(),
    seccion: sectionSelect.value,
    grado: gradeSelect.value,
    eps: document.getElementById('student-eps').value.trim(),
    acudiente: document.getElementById('guardian-name').value.trim(),
    telefono: document.getElementById('guardian-phone').value.trim(),
    correo: document.getElementById('guardian-email').value.trim() || 'No registrado',
    documentos: docsSeleccionados,
    fecha: new Date().toISOString().split('T')[0]
  };

  estudiantes.unshift(nuevoEstudiante);
  guardarEnStorage();
  renderizarTodo();

  enrollmentForm.reset();
  gradeSelect.disabled = true;
  gradeSelect.innerHTML = '<option value="">-- Primero elija sección --</option>';
  alert('¡Matrícula registrada exitosamente en el Colegio Adventista Libertad!');
});

function guardarEnStorage() {
  localStorage.setItem('matriculas_cal', JSON.stringify(estudiantes));
}

function actualizarKPIs() {
  document.getElementById('kpi-total').textContent = estudiantes.length;
  document.getElementById('kpi-preescolar').textContent = estudiantes.filter(e => e.seccion === 'Preescolar').length;
  document.getElementById('kpi-primaria').textContent = estudiantes.filter(e => e.seccion === 'Primaria').length;
  document.getElementById('kpi-bachillerato').textContent = estudiantes.filter(e => e.seccion === 'Bachillerato').length;
  document.getElementById('kpi-pendientes').textContent = estudiantes.filter(e => e.documentos.length < 5).length;
}

function renderizarTabla() {
  const texto = searchInput.value.toLowerCase();
  const seccionFiltro = filterSection.value;

  const filtrados = estudiantes.filter(est => {
    const coincideTexto = est.nombre.toLowerCase().includes(texto) || est.numDoc.includes(texto);
    const coincideSeccion = seccionFiltro === 'Todas' || est.seccion === seccionFiltro;
    return coincideTexto && coincideSeccion;
  });

  studentsTbody.innerHTML = '';

  if (filtrados.length === 0) {
    studentsTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem;">No se encontraron estudiantes con ese filtro.</td></tr>`;
    return;
  }

  filtrados.forEach(est => {
    const alDia = est.documentos.length === 5;
    const badgeHtml = alDia
      ? `<span class="status-badge status-ok">Matriculado (Al día)</span>`
      : `<span class="status-badge status-pending">Pendiente (${est.documentos.length}/5)</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${est.tipoDoc}</strong> ${est.numDoc}</td>
      <td>${est.nombre}</td>
      <td>${est.seccion}</td>
      <td>${est.grado}</td>
      <td>${est.acudiente}<br><small>${est.telefono}</small></td>
      <td>${badgeHtml}</td>
      <td>
        <div class="action-btns">
          <button class="btn-sm btn-view" onclick="verComprobante(${est.id})">Comprobante</button>
          <button class="btn-sm btn-delete" onclick="eliminarEstudiante(${est.id})">Eliminar</button>
        </div>
      </td>
    `;
    studentsTbody.appendChild(tr);
  });
}

function verComprobante(id) {
  const est = estudiantes.find(e => e.id === id);
  if (!est) return;

  const estadoTexto = est.documentos.length === 5
    ? '<strong style="color:#009b4d;">MATRÍCULA COMPLETA Y LEGALIZADA</strong>'
    : '<strong style="color:#dc2626;">MATRÍCULA CONDICIONAL (DOCUMENTOS PENDIENTES)</strong>';

  receiptBody.innerHTML = `
    <p><strong>Fecha de Registro:</strong> ${est.fecha}</p>
    <p><strong>Estudiante:</strong> ${est.nombre}</p>
    <p><strong>Identificación:</strong> ${est.tipoDoc} ${est.numDoc}</p>
    <p><strong>Ubicación Académica:</strong> ${est.seccion} — Grado <strong>${est.grado}</strong></p>
    <p><strong>EPS:</strong> ${est.eps}</p>
    <hr style="margin: 0.8rem 0; border: 0; border-top: 1px solid #cbd5e1;">
    <p><strong>Acudiente:</strong> ${est.acudiente}</p>
    <p><strong>Teléfono:</strong> ${est.telefono} | <strong>Correo:</strong> ${est.correo}</p>
    <p><strong>Estado Documental:</strong> ${estadoTexto}</p>
    <p><strong>Documentos Entregados (${est.documentos.length}/5):</strong> ${est.documentos.join(', ') || 'Ninguno'}</p>
  `;

  receiptModal.classList.remove('hidden');
}

function eliminarEstudiante(id) {
  if (confirm('¿Está seguro de eliminar este registro de matrícula?')) {
    estudiantes = estudiantes.filter(e => e.id !== id);
    guardarEnStorage();
    renderizarTodo();
  }
}

closeModal.addEventListener('click', () => receiptModal.classList.add('hidden'));
btnCloseFooter.addEventListener('click', () => receiptModal.classList.add('hidden'));
searchInput.addEventListener('input', renderizarTabla);
filterSection.addEventListener('change', renderizarTabla);

function renderizarTodo() {
  actualizarKPIs();
  renderizarTabla();
}
