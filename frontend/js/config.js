/* Where the REST API lives.
   - Opened from the Express server (http://localhost:3000): same origin -> "/api".
   - Opened some other way (VS Code Live Server, file://): talk to the backend on port 3000. */
const API_BASE = location.port === "3000" ? "/api" : "http://localhost:3000/api";
