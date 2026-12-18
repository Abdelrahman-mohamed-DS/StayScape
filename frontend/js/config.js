/* Express serves the frontend and API from one origin. file:// previews use localhost. */
const API_BASE = location.protocol === "file:" ? "http://localhost:3000/api" : `${location.origin}/api`;
