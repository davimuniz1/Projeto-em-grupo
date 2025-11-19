document.addEventListener("DOMContentLoaded", () => {
  const {
    getCurrentUser,
    updateUser
  } = window.NeoBankUtils;

  const user = getCurrentUser();
  if (!user) return (window.location.href = "login.html");

  const list = document.querySelector("#pix-list");
  const typeEl = document.querySelector("#pix-type");
  const valueEl = document.querySelector("#pix-value");
  const btn = document.querySelector("#add-key");

  function render() {
    list.innerHTML = "";

    user.pixKeys.forEach((key, index) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <strong>${key.type.toUpperCase()}</strong>: ${key.key}
        <button data-index="${index}" class="btn btn-danger btn-small" style="float:right">
          Excluir
        </button>
      `;

      list.appendChild(li);
    });
  }

  // ADICIONAR
  btn.addEventListener("click", () => {
    const type = typeEl.value;
    let val = valueEl.value.trim();

    if (!val && type !== "aleatoria") {
      return alert("Informe um valor.");
    }

    if (type === "aleatoria") {
      val = crypto.randomUUID();
    }

    // Verifica duplicadas
    if (user.pixKeys.some(k => k.key === val)) {
      return alert("Essa chave já está cadastrada!");
    }

    user.pixKeys.push({ type, key: val });
    updateUser(user);

    valueEl.value = "";
    render();
  });

  // REMOVER
  list.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      const index = e.target.dataset.index;
      user.pixKeys.splice(index, 1);
      updateUser(user);
      render();
    }
  });

  render();
});
