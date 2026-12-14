/* Current user / profile.  FUTURE API: POST /api/auth/login, POST /api/auth/register,
   GET & PUT /api/users/me. For now a single demo user acts as the session. */
// Demo visitor used until someone logs in (Phase 1 auth is still simulated with localStorage).
const DEFAULT_USER = { id: 1, name: "Guest Traveler", email: "guest@stayscape.com", role: "user" };
const AuthService = {
  /** @returns {Promise<{id:number,name:string,email:string,role:string}>} */
  async getCurrentUser() {
    await Net.delay(40);
    let u = Store.get(Store.KEYS.USER, null);
    if (!u) {
      u = { ...DEFAULT_USER };
      Store.set(Store.KEYS.USER, u);
    }
    return u;
  },
  /** True when a real (non-demo) account is signed in. */
  isLoggedIn() {
    return !!Store.get(Store.KEYS.SESSION, null);
  },
  /** FUTURE: POST /api/auth/register — 422 invalid, 409 email already used */
  async register({ name, email, password }) {
    await Net.delay(250);
    const details = [];
    if (!Validators.name(name))
      details.push("Enter your full name (3+ characters).");
    if (!Validators.email(email)) details.push("Enter a valid email address.");
    if (!Validators.password(password))
      details.push(
        "Password must be at least 8 characters with a letter and a number.",
      );
    if (details.length) throw new ApiError(422, "Validation failed", details);
    const users = Store.get(Store.KEYS.USERS, []);
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      throw new ApiError(409, "This email is already registered.");
    const user = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      role: "user",
      password,
    };
    users.push(user);
    Store.set(Store.KEYS.USERS, users);
    return this._startSession(user);
  },
  /** FUTURE: POST /api/auth/login — 401 on bad credentials */
  async login({ email, password }) {
    await Net.delay(250);
    if (!Validators.email(email) || !password)
      throw new ApiError(422, "Validation failed", [
        "Enter your email and password.",
      ]);
    const u = Store.get(Store.KEYS.USERS, []).find(
      (x) =>
        x.email.toLowerCase() === email.trim().toLowerCase() &&
        x.password === password,
    );
    if (!u) throw new ApiError(401, "Incorrect email or password.");
    return this._startSession(u);
  },
  logout() {
    Store.remove(Store.KEYS.SESSION);
    Store.remove(Store.KEYS.USER);
  },
  _startSession(u) {
    const { password, ...pub } = u; // never keep the password in the session
    Store.set(Store.KEYS.SESSION, true);
    Store.set(Store.KEYS.USER, pub);
    return pub;
  },
  /** FUTURE: PUT /api/users/me — 422 on invalid input */
  async updateProfile({ name, email }) {
    await Net.delay(200);
    const details = [];
    if (!Validators.name(name)) details.push("Enter your full name.");
    if (!Validators.email(email)) details.push("Enter a valid email address.");
    if (details.length) throw new ApiError(422, "Validation failed", details);
    const u = {
      ...(await this.getCurrentUser()),
      name: name.trim(),
      email: email.trim(),
    };
    Store.set(Store.KEYS.USER, u);
    return u;
  },
};
