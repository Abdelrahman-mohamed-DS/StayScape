/* Login + Register page logic (mode comes from <body data-mode>). */
(() => {
  Layout.init("auth");
  const mode = document.body.dataset.mode;
  const form = $("#af"),
    err = $("#ae"),
    btn = $("#ab");
  const label = btn.textContent;
  form.onsubmit = async (e) => {
    e.preventDefault();
    err.textContent = "";
    $$("input").forEach((i) => i.classList.remove("bad"));
    if (mode === "register" && $("#pw").value !== $("#pc").value) {
      $("#pc").classList.add("bad");
      err.textContent = "Passwords do not match.";
      return;
    }
    btn.disabled = true;
    btn.textContent = "Please wait…";
    try {
      if (mode === "register")
        await AuthService.register({
          name: $("#nm").value,
          email: $("#em").value,
          password: $("#pw").value,
        });
      else
        await AuthService.login({
          email: $("#em").value,
          password: $("#pw").value,
        });
      UI.toast(mode === "register" ? "Account created" : "Welcome back!");
      setTimeout(() => {
        location.href = `${ROOT}index.html`;
      }, 600);
    } catch (ex) {
      err.textContent = ex.details?.[0] || ex.message;
      $("#em").classList.add("bad");
      btn.disabled = false;
      btn.textContent = label;
    }
  };
})();
