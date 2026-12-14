/* Shared validation rules. The same rules are used by the forms (UX) and by the
   mock services (which mimic the future server-side validation). */
const Validators = {
  name: (v) => String(v || "").trim().length >= 3,
  email: (v) => /^\S+@\S+\.\S+$/.test(String(v || "")),
  phone: (v) => /^\+?\d{9,14}$/.test(String(v || "").replace(/\s/g, "")),
  password: (v) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(String(v || "")),
  card: (v) => /^\d{16}$/.test(String(v || "").replace(/\s/g, "")),
};
