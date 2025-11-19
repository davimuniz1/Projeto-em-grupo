document.addEventListener("DOMContentLoaded", () => {
  const {
    getCurrentUser,
    updateUser,
    logout,
    loadUsers,
    saveUsers
  } = window.NeoBankUtils;

  const user = getCurrentUser();
  if (!user) return (window.location.href = "login.html");

  const newName = document.querySelector("#new-name");
  const saveName = document.querySelector("#save-name");

  const oldPass = document.querySelector("#old-pass");
  const newPass = document.querySelector("#new-pass");
  const savePass = document.querySelector("#save-pass");

  const deleteBtn = document.querySelector("#delete-account");

  // ALTERAR NOME
  saveName.addEventListener("click", () => {
    if (!newName.value.trim()) return alert("Informe um nome válido.");
    user.name = newName.value.trim();
    updateUser(user);
    alert("Nome atualizado!");
  });

  // ALTERAR SENHA
  savePass.addEventListener("click", () => {
    if (oldPass.value !== user.password) return alert("Senha atual incorreta.");
    if (newPass.value.length < 4) return alert("Senha muito curta.");
    user.password = newPass.value;
    updateUser(user);
    alert("Senha alterada com sucesso!");
  });

  // EXCLUIR CONTA
  deleteBtn.addEventListener("click", () => {
    if (!confirm("Tem certeza? Isso apagará sua conta para sempre.")) return;

    const users = loadUsers().filter(u => u.email !== user.email);
    saveUsers(users);
    logout();
    alert("Conta excluída.");
    window.location.href = "register.html";
  });
});
