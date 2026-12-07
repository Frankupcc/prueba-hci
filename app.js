document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. DATOS DEL CATÁLOGO DE SALAS (6 SALAS REALES)
  // ==========================================================================
  const roomsData = [
    {
      id: 'A1',
      title: 'Sala A1 - Piso 1',
      floor: '1',
      description: 'Capacidad para 4 personas. Equipada con pizarra acrílica, 4 tomas de corriente y luz natural.',
      available: true
    },
    {
      id: 'A2',
      title: 'Sala A2 - Piso 1',
      floor: '1',
      description: 'Capacidad para 6 personas. Incluye pantalla LED de 50" con cable HDMI y aislamiento acústico.',
      available: false
    },
    {
      id: 'B1',
      title: 'Sala B1 - Piso 2',
      floor: '2',
      description: 'Capacidad para 4 personas. Mesa colaborativa, pizarra de vidrio y conexión Wi-Fi de alta velocidad.',
      available: true
    },
    {
      id: 'B2',
      title: 'Sala B2 - Piso 2',
      floor: '2',
      description: 'Capacidad para 8 personas. Ideal para exposiciones grupales con proyector y pizarra doble.',
      available: true
    },
    {
      id: 'C1',
      title: 'Sala C1 - Piso 3',
      floor: '3',
      description: 'Capacidad para 2 personas. Cabina silenciosa para estudio individual o tutorías virtuales.',
      available: false
    },
    {
      id: 'C2',
      title: 'Sala C2 - Piso 3',
      floor: '3',
      description: 'Capacidad para 6 personas. Equipada con monitor interactivo, aire acondicionado y 6 enchufes.',
      available: true
    }
  ];

  // ==========================================================================
  // 2. REFERENCIAS AL DOM
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  const searchInput = document.getElementById('search-input');
  const floorFilter = document.getElementById('floor-filter');
  const roomsGrid = document.getElementById('rooms-grid');
  const resultsCount = document.getElementById('results-count');

  const bookingSection = document.getElementById('reservar');
  const bookingForm = document.getElementById('booking-form');
  const studentNameInput = document.getElementById('student-name');
  const studentCodeInput = document.getElementById('student-code');
  const selectedRoomInput = document.getElementById('selected-room');

  const errorStudentName = document.getElementById('error-student-name');
  const errorStudentCode = document.getElementById('error-student-code');
  const errorSelectedRoom = document.getElementById('error-selected-room');

  const confirmationBox = document.getElementById('confirmation-box');
  const confirmationDetails = document.getElementById('confirmation-details');
  const resetBookingBtn = document.getElementById('reset-booking-btn');

  // ==========================================================================
  // 3. MENÚ HAMBURGUESA MÓVIL ACCESIBLE
  // ==========================================================================
  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    menuToggle.setAttribute(
      'aria-label',
      isExpanded ? 'Abrir menú de navegación' : 'Cerrar menú de navegación'
    );
    primaryNav.classList.toggle('is-open');
  });

  // Cerrar menú móvil al hacer clic en un enlace
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (primaryNav.classList.contains('is-open')) {
        primaryNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      }
    });
  });

  // ==========================================================================
  // 4. RENDERIZADO Y FILTRADO DEL CATÁLOGO DE SALAS
  // ==========================================================================
  function renderRooms(rooms) {
    roomsGrid.innerHTML = '';

    resultsCount.textContent =
      rooms.length === 1
        ? 'Mostrando 1 sala'
        : `Mostrando ${rooms.length} salas`;

    if (rooms.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'empty-state';
      emptyMessage.innerHTML =
        '<p><strong>No se encontraron salas</strong> con los criterios seleccionados. Intenta limpiar el buscador o cambiar de piso.</p>';
      roomsGrid.appendChild(emptyMessage);
      return;
    }

    rooms.forEach((room) => {
      const card = document.createElement('article');
      card.className = 'room-card';

      const badgeClass = room.available ? 'badge-available' : 'badge-occupied';
      const badgeText = room.available ? '✓ Disponible' : '✕ Ocupada';

      card.innerHTML = `
        <div>
          <div class="room-card-top">
            <h3 class="room-title">${room.title}</h3>
            <span class="badge ${badgeClass}">${badgeText}</span>
          </div>
          <p class="room-description">${room.description}</p>
        </div>
        <button 
          type="button" 
          class="btn btn-primary btn-full select-room-btn" 
          data-room-title="${room.title}"
          ${!room.available ? 'disabled aria-disabled="true"' : ''}
          aria-label="${room.available ? `Seleccionar ${room.title}` : `${room.title} no disponible`}">
          Seleccionar sala
        </button>
      `;

      roomsGrid.appendChild(card);
    });
  }

  function filterRooms() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedFloor = floorFilter.value;

    const filtered = roomsData.filter((room) => {
      const matchesFloor =
        selectedFloor === 'todos' || room.floor === selectedFloor;
      const matchesSearch =
        room.title.toLowerCase().includes(query) ||
        room.description.toLowerCase().includes(query);
      return matchesFloor && matchesSearch;
    });

    renderRooms(filtered);
  }

  searchInput.addEventListener('input', filterRooms);
  floorFilter.addEventListener('change', filterRooms);

  // ==========================================================================
  // 5. SELECCIÓN DE SALA Y SCROLL SUAVE AL FORMULARIO
  // ==========================================================================
  roomsGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.select-room-btn');
    if (!button || button.disabled) return;

    const roomTitle = button.getAttribute('data-room-title');

    // Si estaba visible una confirmación anterior, restaurar el formulario
    if (!confirmationBox.hidden) {
      resetBookingState();
    }

    selectedRoomInput.value = roomTitle;
    clearFieldError(selectedRoomInput, errorSelectedRoom);

    bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Enfocar el primer campo vacío tras el desplazamiento
    setTimeout(() => {
      if (!studentNameInput.value.trim()) {
        studentNameInput.focus({ preventScroll: true });
      } else if (!studentCodeInput.value.trim()) {
        studentCodeInput.focus({ preventScroll: true });
      }
    }, 450);
  });

  // ==========================================================================
  // 6. VALIDACIÓN DEL FORMULARIO Y CONFIRMACIÓN
  // ==========================================================================
  function setFieldError(inputElement, errorElement, message) {
    inputElement.classList.add('is-invalid');
    inputElement.setAttribute('aria-invalid', 'true');
    errorElement.textContent = message;
  }

  function clearFieldError(inputElement, errorElement) {
    inputElement.classList.remove('is-invalid');
    inputElement.removeAttribute('aria-invalid');
    errorElement.textContent = '';
  }

  // Limpiar errores en tiempo real al escribir
  studentNameInput.addEventListener('input', () => {
    if (studentNameInput.value.trim().length >= 3) {
      clearFieldError(studentNameInput, errorStudentName);
    }
  });

  studentCodeInput.addEventListener('input', () => {
    if (/^[a-zA-Z0-9]{6,12}$/.test(studentCodeInput.value.trim())) {
      clearFieldError(studentCodeInput, errorStudentCode);
    }
  });

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    let isValid = true;
    let firstInvalidField = null;

    const nameVal = studentNameInput.value.trim();
    const codeVal = studentCodeInput.value.trim();
    const roomVal = selectedRoomInput.value.trim();

    // Validar Nombre completo
    if (!nameVal) {
      setFieldError(
        studentNameInput,
        errorStudentName,
        'Por favor, ingresa tu nombre completo.'
      );
      isValid = false;
      firstInvalidField = firstInvalidField || studentNameInput;
    } else if (nameVal.length < 3 || !/^[a-zA-ZÀ-ÿ\s]+$/.test(nameVal)) {
      setFieldError(
        studentNameInput,
        errorStudentName,
        'Ingresa un nombre válido (solo letras y al menos 3 caracteres).'
      );
      isValid = false;
      firstInvalidField = firstInvalidField || studentNameInput;
    } else {
      clearFieldError(studentNameInput, errorStudentName);
    }

    // Validar Código universitario
    if (!codeVal) {
      setFieldError(
        studentCodeInput,
        errorStudentCode,
        'Por favor, ingresa tu código universitario.'
      );
      isValid = false;
      firstInvalidField = firstInvalidField || studentCodeInput;
    } else if (!/^[a-zA-Z0-9]{6,12}$/.test(codeVal)) {
      setFieldError(
        studentCodeInput,
        errorStudentCode,
        'El código debe tener entre 6 y 12 caracteres alfanuméricos (ej. U202410895).'
      );
      isValid = false;
      firstInvalidField = firstInvalidField || studentCodeInput;
    } else {
      clearFieldError(studentCodeInput, errorStudentCode);
    }

    // Validar Sala seleccionada
    if (!roomVal) {
      setFieldError(
        selectedRoomInput,
        errorSelectedRoom,
        'Selecciona una sala disponible del catálogo superior antes de confirmar.'
      );
      isValid = false;
      firstInvalidField = firstInvalidField || selectedRoomInput;
    } else {
      clearFieldError(selectedRoomInput, errorSelectedRoom);
    }

    if (!isValid) {
      firstInvalidField.focus();
      return;
    }

    // Envío exitoso: mostrar caja verde de confirmación
    bookingForm.hidden = true;
    confirmationDetails.innerHTML = `
      <strong>${roomVal}</strong> reservada a nombre de <strong>${nameVal}</strong> (Código: <strong>${codeVal.toUpperCase()}</strong>).
    `;
    confirmationBox.hidden = false;
    resetBookingBtn.focus();
  });

  // ==========================================================================
  // 7. REINICIAR / CANCELAR RESERVA
  // ==========================================================================
  function resetBookingState() {
    bookingForm.reset();
    clearFieldError(studentNameInput, errorStudentName);
    clearFieldError(studentCodeInput, errorStudentCode);
    clearFieldError(selectedRoomInput, errorSelectedRoom);

    confirmationBox.hidden = true;
    bookingForm.hidden = false;
  }

  resetBookingBtn.addEventListener('click', () => {
    resetBookingState();
    studentNameInput.focus();
  });

  // Inicializar renderizado del catálogo
  renderRooms(roomsData);
});