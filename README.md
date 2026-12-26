# MicroTaskHub-MongoDB

![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-6DB33F?logo=springboot&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Spring%20Data-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

MicroTaskHub-MongoDB is the Spring Data MongoDB (NoSQL) port of [MicroTaskHub-PostgreSQL](https://github.com/tarunkartikeya/MicroTaskHub-PostgreSQL). It provides the same task management, RBAC role/menu mapping, HttpOnly cookie JWT session, and profile JWT functionality backed by MongoDB document collections (`String` IDs) paired with the React 19 + Vite 8 frontend.

---

## Key Features

- **MongoDB Document Persistence:** Six `@Document` collections (`users`, `roles`, `menus`, `rolesmapping`, `tasks`, `jwttokens`) with unique indexes on `users.email` and `jwttokens.token`. Excludes `DataSourceAutoConfiguration`.
- **Cookie-Based JWT Auth & Logout Revocation:** HMAC-signed JWT issued in an `HttpOnly`, `SameSite=Lax` cookie and tracked on the `users` document for server-side invalidation on logout.
- **Role & Menu Mapping:** Create/list roles and menus and map dynamic navigation menus per role.
- **Task Management CRUD:** Create, list, filter by assigned user, update, and delete tasks (`/taskservice/tasks/{id}`).
- **Profile JWT Storage:** Authenticated `generateprofilejwt` and `verifyprofilejwt` endpoints persisted in `jwttokens`.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 4.0.6 (`war`), Spring WebMVC, Spring Data MongoDB, `jjwt` 0.13.0, `springdoc-openapi-starter-webmvc-ui` 3.0.2, Maven Wrapper |
| Database | MongoDB (configured for MongoDB Atlas in `application.properties`) |
| Frontend | React 19.2, React Router DOM 7.14, Vite 8.0, ESLint 9.39 |

*Note: `spring-boot-starter-mail` is declared in `pom.xml` but unused.*

---

## System Architecture

```mermaid
flowchart LR
    UI["React 19 SPA (Vite :5173)"]
    Proxy["Vite Dev Proxy* (/authservice, /taskservice)"]
    API["Spring Boot 4.0.6 API (backendMango :8000)"]
    DB[("MongoDB Collections")]

    UI --> Proxy --> API
    API -->|Spring Data MongoDB| DB
```

*\*Proxy port mismatch: `frontend/vite.config.js` currently targets `http://localhost:8004`, while the backend runs on port `8000`.*

### REST Endpoints

Same route contract as `MicroTaskHub-PostgreSQL` (`Task` `{id}` path parameters use `String` Mongo ObjectIDs):

- `UsersController` (`/authservice`): `POST /signup`, `POST /signin`, `GET /uinfo`, `POST /logout`, `POST /generateprofilejwt`, `POST /verifyprofilejwt`, `GET /listusers`, `POST /updateuserstatus`, `GET /test`
- `RolesController` (`/authservice`): `GET /roles`, `GET /menus`, `GET /rolemenus/{role}`, `POST /addrole`, `POST /addmenu`, `POST /maprolemenus`
- `Taskcontroller` (`/taskservice`): `POST /tasks`, `GET /tasks`, `GET /tasks/assigned?user=`, `PUT /tasks/{id}`, `DELETE /tasks/{id}`

---

## Project Structure

```text
MicroTaskHub-MongoDB/
├── backendMango/
│   ├── src/main/java/mth/
│   │   ├── controller/        # UsersController, RolesController, Taskcontroller
│   │   ├── models/            # Mongo @Document models
│   │   ├── repository/        # Spring Data MongoDB repositories
│   │   ├── services/          # JwtService, UsersService, RolesService, TaskService
│   │   ├── CoreservicesApplication.java
│   │   └── ServletInitializer.java
│   ├── src/main/resources/application.properties
│   ├── src/test/java/mth/CoreservicesApplicationTests.java
│   ├── Readme.txt             # Outdated PostgreSQL instructions copied from SQL version
│   ├── mvnw / mvnw.cmd
│   └── pom.xml
├── frontend/
│   ├── public/                # UI icons
│   ├── src/                   # Identical to MicroTaskHub-PostgreSQL frontend
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **JDK 21+**
- **MongoDB** (local instance or MongoDB Atlas cluster)
- **Node.js 18+** and `npm`

---

## Installation and Setup

```bash
git clone https://github.com/tarunkartikeya/MicroTaskHub-MongoDB.git
cd MicroTaskHub-MongoDB
```

1. **Configure MongoDB:** Replace the connection URI in `backendMango/src/main/resources/application.properties` with your own local or Atlas URI (or externalize via environment variables). Do **not** use the committed URI.
2. **Fix Vite proxy port (required for local dev):** Update `http://localhost:8004` to `http://localhost:8000` in `frontend/vite.config.js` so frontend requests reach `backendMango`.
3. **Start the backend (`http://localhost:8000`):**

```bash
cd backendMango
# Windows
.\mvnw.cmd spring-boot:run
# Linux / macOS
./mvnw spring-boot:run
```

4. **Start the frontend (`http://localhost:5173`):**

```bash
cd frontend
npm install
npm run dev
```

*(Note: Not executed during this audit due to missing local DB configuration and the committed Atlas credential warning below.)*

---

## Environment Variables

No environment variables are currently read by code. Recommended placeholders when externalizing configuration:

```properties
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=<random-256-bit-secret>
OPENWEATHER_API_KEY=<optional-weather-key>
```

---

## Testing and Validation

- Only the default empty `CoreservicesApplicationTests.contextLoads()` test is present.
- No integration or frontend tests exist. Not executed during this audit.

---

## Known Security Issues and Bugs

> **Action Required:** Immediately rotate the MongoDB Atlas credentials committed in `backendMango/src/main/resources/application.properties` and the shared JWT signing secret in `JwtService.java`.

1. **Exposed MongoDB Atlas URI:** `backendMango/src/main/resources/application.properties` commits a `mongodb+srv://` URI containing embedded credentials.
2. **Unauthenticated user data exposure:** `GET /authservice/listusers` lacks auth and returns raw `Users` documents (including plaintext passwords and active session tokens).
3. **Hardcoded keys & plaintext passwords:** Hardcoded JWT secret (`JwtService.java`), hardcoded OpenWeatherMap API key (`frontend/src/components/Landing.jsx`), and plaintext password storage/comparison.
4. **Privilege escalation & unauthenticated mutations:** Signup trusts client-supplied `role`; `updateuserstatus`, `RolesController`, and `Taskcontroller` endpoints have no auth checks.
5. **CORS & Cookie mismatch:** `UsersController` uses `@CrossOrigin(origins = "*")` alongside cookie authentication (`secure(true)` omitted).
6. **Configuration & code bugs:** `frontend/vite.config.js` proxies to port `8004` instead of `8000`. `backendMango/Readme.txt` still contains PostgreSQL setup SQL. `MenusRepository.getMaxMid()` / `RolesRepository.getMaxRole()` compute max IDs via `findAll().stream()` (non-atomic). `Home.jsx` calls unimplemented `POST /authservice/resetpassword`. `Landing.jsx` hardcodes the weather city.
7. **Hygiene:** Non-professional media assets (`fahhhhh.mp3`, `okbye.mp4`) are tracked in `frontend/`.

---

## Future Improvements

- Rotate exposed MongoDB Atlas and JWT secrets and move all configuration to environment variables.
- Fix `vite.config.js` proxy port (`8004` → `8000`) and rewrite `backendMango/Readme.txt` for MongoDB.
- Add Spring Security, BCrypt hashing, DTO projections, and RBAC enforcement on all protected routes.
- Replace `findAll().stream()` max-ID generation with atomic sequence counters or ObjectIDs.
- Remove non-professional media assets and add unit/integration tests.

---

## Contributors

- **Bhavana Tarun Bala Anjani Kartikeya** (`tarunkartikeya` / `klu-2500030890`) — sole contributor in git history (1 commit).

---

## License

No `LICENSE` file is currently present in this repository. All rights reserved by the author until a license is added.
