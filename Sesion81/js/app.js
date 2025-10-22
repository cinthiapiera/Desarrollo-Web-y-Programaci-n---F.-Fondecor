// let posts = [];

let state = {
  users: [],
  posts: [
    { id: 1, userId: 101, userName: "Usuario Demo", text: "Hola, esta es mi primera publicación", createdAt: new Date().toLocaleString() },
    { id: 2, userId: 102, userName: "María López", text: "Qué buen día para programar en JavaScript", createdAt: new Date().toLocaleString() },
    { id: 3, userId: 103, userName: "Carlos Pérez", text: "Me encanta aprender sobre arrays", createdAt: new Date().toLocaleString() }
  ],
  avatarsCache: {}
};

// Cargar usuarios desde JSON
fetch('./data/users.json')
  .then(res => res.json())
  .then(data => {
    state.users = data;

    state.users.forEach(user => {
      if(!user.avatar){
        if(state.avatarsCache[user.id]){
          user.avatar = state.avatarsCache[user.id]
        }else {
          $.get("https://randomuser.me/api/", function (response){
            const avatarUrl = response.results[0].picture.thumbnail;
            user.avatar = avatarUrl;
            state.avatarsCache[user.id] = avatarUrl;
            
            renderUsers(state.users)
            renderPosts(state.posts)
          }).fail(function(){
            document.getElementById("alerts").innerHTML = `
              <div class="alert alert-danger">No se pudieron cargar los avatares. Revisa tu conexion</div>
            `;
          })
        }
      }
    });

    renderUsers(state.users);
    renderPosts(state.posts); // ahora con nombres/avatares
  })
  .catch(err => {
    document.querySelector("aside").innerHTML = `
      <div class="alert alert-danger">No se pudieron cargar los usuarios.</div>
    `;
  });


const form = document.getElementById("postForm");
const textarea = document.getElementById("postText");
const alertbox = document.getElementById("alert-box");

const searchInput = document.getElementById("searchInput");
const userFilter = document.getElementById("userFilter");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // Evitar el recargo de la página

  const texto = textarea.value.trim();

  if (texto !== "") {
    // Crear objeto publicación
    const newPost = {
      id: state.posts.length + 1,
      userId: 101,
      userName: "Usuario Demo",
      text: texto,
      createdAt: new Date().toLocaleString()
    };

    // Agregar al inicio del array
    state.posts.unshift(newPost);

    // Renderizar publicaciones
    renderPosts(state.posts);

    //actualizar las opciones del select
    updateUserFilterOptions(state.posts);

    // Limpiar textarea y alerta
    textarea.value = "";
    alertbox.innerHTML = "";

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

    const card= `
      <div class="card mb-3">
        <div class="card-body d-flex">
          ${user ? `<img src="${user.avatar}" alt="${user.name}" class="rounded-circle me-3" width="50" height="50">` : ""}
          <div>
            <h5 class="card-title mb-1">${user ? user.name : post.userName}</h5>
            <h6 class="card-subtitle mb-2 text-muted">${post.createdAt}</h6>
            <p class="card-text">${post.text}</p>
            <button class="btn btn-sm btn-secondary me-2" disabled>Editar</button>
            <button class="btn btn-sm btn-danger" disabled>Eliminar</button>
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

// Inicializar
renderPosts(state.posts);
updateUserFilterOptions(state.posts);