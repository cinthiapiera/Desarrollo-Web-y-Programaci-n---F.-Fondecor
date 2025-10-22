let state = {
  users: [],
  posts: [],
};

const form = document.getElementById("postForm");
const textarea = document.getElementById("postText");
const alertbox = document.getElementById("alert-box");
const searchInput = document.getElementById("searchInput");
const userFilter = document.getElementById("userFilter");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // Evitar el recargo de la página

  if (!auth.currentUser) {
    alertbox.innerHTML = `
      <div class="alert alert-warning alert-dismissible fade show" role="alert">
        Debes iniciar sesión para publicar.
      </div>
    `;
    return;
  }

  const texto = textarea.value.trim();

  if (texto !== "") {
    const userData = state.users.find(u => u.id === auth.currentUser.uid);

    db.collection("posts").add({
      text: texto,
      userId: userData.id,
      userName: userData.name,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
      textarea.value = "";
      alertbox.innerHTML = "";
    }).catch(err => {
      alertbox.innerHTML = `
        <div class="alert alert-danger">Error al publicar: ${err.message}</div>
      `;
    });

  } else {
    alertbox.innerHTML = `
      <div class="alert alert-warning alert-dismissible fade show" role="alert">
      No puedes publicar un texto vacío.
      </div>
    `;
    return; // salimos de la función
  }
});

function renderUsers(lista) {
  const aside = document.querySelector("aside");
  aside.innerHTML = `
    <div class="list-group">
      ${lista.map(u => `
        <div class="list-group-item d-flex align-items-center">
          <img src="${u.avatar}" alt="${u.name}" class="rounded-circle me-2" width="40" height="40">
          <div>
            <strong>${u.name}</strong><br>
            <small class="text-muted">${u.bio}</small>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderPosts(lista){
  const feed = document.getElementById("feed"); 
  feed.innerHTML = "";

  lista.forEach(post => {

    const user = state.users.find(u => u.id == post.userId);

        // Formatear fechas (createdAt y editedAt)
    const createdAtStr = post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleString() : "";
    const editedBadge = post.editedAt ? ' <small class="text-muted">(editado)</small>' : "";

    // Determinar si mostrar botones (si el usuario actual es el autor)
    const isAuthor = auth.currentUser && post.userId === auth.currentUser.uid;

    const card= `
      <div class="card mb-3">
        <div class="card-body d-flex">
          ${user ? `<img src="${user.avatar}" alt="${user.name}" class="rounded-circle me-3" width="50" height="50">` : ""}
          <div>
            <h5 class="card-title mb-1">${user ? user.name : post.userName}</h5>
            <h6 class="card-subtitle mb-2 text-muted">
              ${createdAtStr}
              ${editedBadge}
            </h6>
            <p class="card-text">${post.text}</p>
            <!-- Botones: visibles solo si es autor -->
            <div class="mt-2">
              ${isAuthor ? `<button class="btn btn-sm btn-secondary btn-edit me-2" data-id="${post.id}">Editar</button>` : ""}
              ${isAuthor ? `<button class="btn btn-sm btn-danger btn-delete" data-id="${post.id}">Eliminar</button>` : ""}
            </div>
          </div>
        </div>
      </div>`;
    feed.innerHTML += card;
  });
}

//Actualizar select de usuarios únicos
function updateUserFilterOptions(posts) {
    const users = [...new Set(posts.map( post => `${post.userId}|${post.userName}`))]
    userFilter.innerHTML = `<option value="">Todos los usuarios</option>`;
    users.forEach( u => {
        const [id, name] = u.split("|");
        userFilter.innerHTML += `<option value="${id}">${name}</option>`
    });
}

//Eventos de búsqueda y filtrado
searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim();
    const userId = userFilter.value;
    renderPosts(filterPosts(query, userId));
})

userFilter.addEventListener("change", () => {
    const query = searchInput.value.trim();
    const userId = userFilter.value;
    renderPosts(filterPosts(query, userId));
})

//Filtrar publicaciones
function filterPosts(query, userId) {
    return state.posts.filter( post => {
        const matchesText = post.text.toLowerCase().includes(query.toLowerCase())
        const matchesUser = userId ? post.userId == userId : true;
        return matchesText && matchesUser;
    })
}

// Usuarios en tiempo real
db.collection("users").onSnapshot(snapshot => {
  state.users = snapshot.docs.map(doc => doc.data());
  renderUsers(state.users);
  renderPosts(state.posts); // Actualiza el feed con los nuevos usuarios
});

// Publicaciones en tiempo real
db.collection("posts")
  .orderBy("createdAt", "desc")
  .onSnapshot(snapshot => {
    state.posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    renderPosts(state.posts);
    updateUserFilterOptions(state.posts);
  });

// 🎯 CRUD: Editar y Eliminar publicaciones
document.addEventListener("click", (e) => {
  const btn = e.target;
  const id = btn.dataset.id;

  // 🗑️ Eliminar
  if (btn.classList.contains("btn-delete")) {
    if (confirm("¿Eliminar esta publicación?")) {
      db.collection("posts").doc(id).delete()
        .then(() => console.log("✅ Publicación eliminada"))
        .catch(err => console.error("❌ Error al eliminar:", err));
    }
  }

  // ✏️ Editar
  if (btn.classList.contains("btn-edit")) {
    const cardBody = btn.closest(".card-body");
    const textEl = cardBody.querySelector(".card-text");
    const original = textEl.textContent.trim();

    // Convertir texto a textarea (inline)
    textEl.outerHTML = `
      <div class="edit-area">
        <textarea class="form-control mb-2">${original}</textarea>
        <button class="btn btn-success btn-sm btn-save" data-id="${id}">Guardar</button>
        <button class="btn btn-secondary btn-sm btn-cancel">Cancelar</button>
      </div>
    `;
  }

  // 💾 Guardar cambios
  if (btn.classList.contains("btn-save")) {
    const cardBody = btn.closest(".card-body");
    const newText = cardBody.querySelector("textarea").value.trim();

    if (!newText) return alert("El texto no puede estar vacío.");

    db.collection("posts").doc(id).update({
      text: newText,
      editedAt: new Date()
    })
    .then(() => {
      cardBody.querySelector(".edit-area").outerHTML = `
        <p class="card-text">${newText} <small class="text-muted">(editado)</small></p>
      `;
      console.log("✅ Publicación actualizada");
    })
    .catch(err => console.error("❌ Error al editar:", err));
  }

  // ❌ Cancelar edición
  if (btn.classList.contains("btn-cancel")) {
    const editArea = btn.closest(".edit-area");
    const originalText = editArea.querySelector("textarea").value.trim();
    editArea.outerHTML = `<p class="card-text">${originalText}</p>`;
  }
});

auth.onAuthStateChanged((user) => {
  renderPosts(state.posts);
  updateUserFilterOptions(state.posts);
})