const form = document.getElementById('formUsuario');
const tabla = document.getElementById('tablaUsuarios');

// Cargar usuarios al iniciar la página
document.addEventListener('DOMContentLoaded', () => {
  cargarUsuarios();
});

// READ: obtener y mostrar usuarios
async function cargarUsuarios() {
  try {
    const r = await fetch('/api/usuarios');
    const usuarios = await r.json();

    tabla.innerHTML = usuarios.map(u => `
  <tr data-id="${u.id}" class="border-bottom border-white-10">
    <td><input class="inp nombre" value="${escapeHtml(u.nombre)}"></td>
    <td><input class="inp correo" value="${escapeHtml(u.correo)}"></td>
    <td><input class="inp celular" value="${escapeHtml(u.celular)}"></td>
    
    <td class="text-end">
      <div class="d-flex justify-content-end gap-2 flex-nowrap">
        <button class="btn editar btn-sm text-nowrap">Actualizar</button>
        <button class="btn eliminar btn-sm text-nowrap">Eliminar</button>
      </div>
    </td>
  </tr>
`).join('');
  } catch (err) {
    console.error(err);
    Swal.fire('¡Ups!', 'Error al cargar los usuarios de la base de datos', 'error');
  }
}

// CREATE: registrar usuario
// CREATE: registrar usuario
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre = document.getElementById('nombre').value;
  const correo = document.getElementById('correo').value;
  const celular = document.getElementById('celular').value;

  try {
    const r = await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, correo, celular })
    });

    const data = await r.json();

    if (!r.ok) {
      Swal.fire('Error', data.error || 'No se pudo registrar', 'error');
      return;
    }

    // Usamos 'await' para que el código se pause hasta que le des clic a "OK"
    await Swal.fire('¡Éxito!', 'Registro exitoso', 'success');

    // Una vez que el usuario cierra el mensaje, ahora sí limpiamos y recargamos
    form.reset();
    location.reload();
    
  } catch (err) {
    console.error(err);
    Swal.fire('Error crítico', 'No se pudo conectar con el servidor', 'error');
  }
});

// Delegación de eventos para UPDATE y DELETE
tabla.addEventListener('click', async (e) => {
  const tr = e.target.closest('tr');
  if (!tr) return;

  const id = tr.dataset.id;

  // UPDATE
  if (e.target.classList.contains('editar')) {
    const nombre = tr.querySelector('.nombre').value;
    const correo = tr.querySelector('.correo').value;
    const celular = tr.querySelector('.celular').value;

    try {
      const r = await fetch(`/api/usuarios/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, celular })
      });

      const data = await r.json();

     if (!r.ok) {
        Swal.fire('Error', data.error || 'No se pudo actualizar', 'error');
        return;
      }

      Swal.fire('¡Actualizado!', 'Usuario actualizado correctamente', 'success');
    } catch (err) {
      console.error(err);
      alert('Error al actualizar');
    }
  }

  // DELETE
  if (e.target.classList.contains('eliminar')) {
    
    // mensaje de aceptar
    const confirmacion = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Se eliminará este usuario permanentemente",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    // Si el usuario le dio a cancelar, detenemos la función
    if (!confirmacion.isConfirmed) return;

    try {
      const r = await fetch(`/api/usuarios/${id}`, { method: 'DELETE' });
      const data = await r.json();

      if (!r.ok) {
        Swal.fire('Error', data.error || 'No se pudo eliminar', 'error');
        return;
      }

      tr.remove();
      Swal.fire('Eliminado', 'Usuario eliminado', 'success');
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Error al eliminar', 'error');
    }
  }
});

// Evita romper HTML al imprimir valores
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}