// const posts = [
//   {
//     id: 1,
//     userId: 101,
//     userName: "María López",
//     text: "¡Hola! Esta es mi primera publicación.",
//     createdAt: "2025-09-10"
//   },
//   {
//     id: 2,
//     userId: 102,
//     userName: "Carlos Pérez",
//     text: "Estoy aprendiendo Bootstrap y me encanta.",
//     createdAt: "2025-09-12"
//   },
//   {
//     id: 3,
//     userId: 103,
//     userName: "Ana Torres",
//     text: "Practicando JavaScript paso a paso.",
//     createdAt: "2025-09-14"
//   },
// ];

const posts = [];

const form = document.getElementById("postForm");
const textarea = document.getElementById("postText");
const alertbox = document.getElementById("alert-box");


form.addEventListener("submit", e => {
  e.preventDefault(); // Evitar el recargo de la página

  const texto = textarea.value.trim();

  if (texto !== "") {
    // Crear objeto publicación
    const newPost = {
      id: posts.length + 1,
      userId: 101,
      userName: "Cinthia Maldonado",
      text: texto,
      createdAt: new Date().toLocaleString()
    };

    // Agregar al inicio del array
    posts.unshift(newPost);

    // Renderizar publicaciones
    renderPosts(posts);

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


function renderPosts(lista){

  const feed = document.getElementById("feed"); 
  feed.innerHTML = "";

  lista.forEach(post => {
    const card= `<div class="card mb-3">
                    <div class="card-body">
                        <h5 class="card-title">${post.userName}</h5>
                        <h6 class="card-subtitle mb-2 text-muted">${post.createdAt}</h6>
                        <p class="card-text">${post.text}</p>
                        <button class="btn btn-sm btn-secondary me-2" disabled>Editar</button>
                        <button class="btn btn-sm btn-danger" disabled>Eliminar</button>
                    </div>
                </div>`;
    feed.innerHTML += card;
  });

}

// renderPosts(posts);