# AGENTS.md

Library management app: two independent apps in sibling folders, no root build tooling. Run all commands from the subfolder.

## Structure

- `bibliotheque/` — Spring Boot backend (Java 17, Spring Boot 4.1.0, Maven wrapper). Package root `com.bibliotheque.bibliotheque`; all code lives in an `Auth` package with mixed-case subpackages (`Auth.config`, `Auth.Controller`, `Auth.dto`, `Auth.service`, `Auth.entity`, `Auth.repository`) — preserve this layout.
- `bibliotheque-frontend/` — Angular 16.2 (NgModule-based, NOT standalone components), SCSS, Karma/Jasmine tests.

## Commands

Backend (`bibliotheque/`):
- Run: `.\mvnw.cmd spring-boot:run` — serves on **port 8081** (not 8080)
- Tests: `.\mvnw.cmd test` (only a context-load smoke test exists)

Frontend (`bibliotheque-frontend/`):
- Dev server: `npm start` (port 4200); build: `npm run build`; tests: `npm test` (Karma, requires Chrome; `karma.conf.js` is committed)
- Headless single run: `npx ng test --watch=false --browsers=ChromeHeadless`

## Backend gotchas

- Requires MySQL running on `localhost:3306` (db `bibliotheque`, user `root`, empty password). `spring.jpa.hibernate.ddl-auto=update` — schema is auto-created from entities, no migrations.
- `application.properties` contains a committed Gmail app password and JWT secret — do not leak them into new files or logs.
- Security: `/auth/**` public, `/uploads/**` public (book cover images), `/api/admin/**` requires ADMIN role, `/api/user/**` requires USER role, everything else requires JWT. CORS allows only `http://localhost:4200`. Errors are mapped by `Auth.config.GlobalExceptionHandler` (IllegalState → 400, `MaxUploadSizeExceededException` → 400 « L'image dépasse la taille maximale autorisée. », DisabledException → 403 « activez votre compte », BadCredentials → 401, validation → 400, mail failure → 500) with a French `message` field.
- Account activation: `register` creates users with `enabled=false` + UUID `activation_token`, sends an email pointing to `http://localhost:4200/activate-account?token=...` (property `application.frontend.activate-account-url`); `GET /auth/activate-account?token=` enables the account. `data.sql` (runs at startup thanks to `spring.jpa.defer-datasource-initialization=true` + `spring.sql.init.mode=always`) seeds the admin `admin@bibliotheque.fr` / `Admin123!` (BCrypt) and enables pre-existing accounts.
- Admin can create/promote admins via `POST /api/admin/users/create-admin` (`{email, password?}` — password required only if the user doesn't exist; existing users are promoted to ADMIN).
- Admin user CRUD (all under `/api/admin/users`, ADMIN-only via SecurityConfig): `GET` (list `UserResponse`), `GET /{id}`, `POST` (`CreateUserRequest`, creates enabled account, 201), `PUT /{id}` (`UpdateUserRequest`: firstname/lastname/email/role/enabled), `DELETE /{id}`. `UserResponse` (id, firstname, lastname, email, role, enabled, createdAt) never exposes the password hash. `User.createdAt` is `@CreationTimestamp` (nullable column; added manually to MySQL if ddl-auto missed it). Errors reuse `GlobalExceptionHandler` (`IllegalStateException` → 400 with French message, e.g. « Un compte existe déjà avec cet email »).
- Books CRUD: `AdminBookController` (`/api/admin/books`, ADMIN-only) with `GET`, `POST`/`PUT` as **multipart** (`@RequestPart("book")` JSON payload + optional `@RequestPart("cover")` image), `DELETE /{id}`, `POST /{id}/cover` (replace image). `BookController` (`/api/books`, any authenticated user) with `GET ?search=&category=` (combined LIKE search on title/author via `BookRepository.search`) and `GET /{id}`. Covers stored in `uploads/books/` (UUID filename, `image/*` only, 10 MB max via `spring.servlet.multipart.*`), served statically by `Auth.config.WebConfig` mapping `/uploads/**` → `file:uploads/`; `Book.coverImageUrl` is relative (`/uploads/books/...`) — frontend prefixes `http://localhost:8081`. ISBN unique (duplicate → 400 « Un livre existe déjà avec cet ISBN »); old cover file is deleted on replace/delete.
- User profile fields (optional, nullable columns): `User.dateOfBirth` (LocalDate), `User.phoneNumber` (validated `^(2|4|5|9)[0-9]{7}$` — Tunisian mobile), `User.region` (enum `Region`, 24 Tunisian governorates: ARIANA, BEJA, BEN_AROUS, BIZERTE, GABES, GAFSA, JENDOUBA, KAIROUAN, KASSERINE, KEBILI, LE_KEF, MAHDIA, MANOUBA, MEDENINE, MONASTIR, NABEUL, SFAX, SIDI_BOUZID, SILIANA, SOUSSE, TATAOUINE, TOZEUR, TUNIS, ZAGHOUAN). Set on register (`RegistrationRequest`), admin create/update (`CreateUserRequest`/`UpdateUserRequest`), exposed in `UserResponse`. Book categories: enum `Category` (ROMAN, SCIENCE_FICTION, HISTOIRE, BIOGRAPHIE, JEUNESSE, BD_MANGA, ESSAI, POESIE, AUTRE).
- JWT carries a `role` claim (USER/ADMIN) decoded client-side; the password-reset token is a UUID stored on the user row, expires after 15 min; email link points to `http://localhost:4200/reset-password?token=...` (set via `application.frontend.reset-password-url`).
- UI-facing messages and code comments are in French.

## Frontend gotchas

- Base URLs `http://localhost:8081/auth` and `http://localhost:8081/api` are hardcoded in `src/app/services/auth.service.ts` (same `api` base reused in `user.service.ts` and `book.service.ts`; `BookService.getCoverUrl()` prefixes the base for `/uploads/...` relative URLs).
- JWT stored in `localStorage` under key `token`, role under key `role`; `isLoggedIn()` checks token presence AND expiry via jwt-decode. Routes are `/user/dashboard`, `/user/books` (catalog) and `/admin/dashboard`, `/admin/users`, `/admin/books` (management), nested under parent layout routes `/user` / `/admin` (`AdminLayoutComponent` / `UserLayoutComponent` in `pages/dashboard/*/admin-layout|user-layout/`, light theme via `app-layout` mixin, `routerLinkActive="is-active"`), protected by `AuthGuard` + `RoleGuard` (route `data.roles`); login and RoleGuard redirect to `/<role>/dashboard`. An `AuthInterceptor` adds `Authorization: Bearer <token>`.
- Admin pages (`user-management`, `book-management`) share a pattern: page header + message banners + table card + modal form (`.modal-backdrop/.modal/.form-row/.form-field`), delete with inline confirmation, French error from `err.error.message`. Book management uses multipart FormData: `book` part = JSON Blob (`new Blob([JSON.stringify(payload)], {type:'application/json'})`), optional `cover` part = file; cover preview via FileReader; backend returns relative cover URL. User catalog (`book-catalog`) uses a card grid, debounced search (300 ms), category filter and a detail modal; constants `REGIONS` (user.model.ts) and `BOOK_CATEGORIES` + `categoryLabel()` (book.model.ts) hold the French labels.
- Layout: components in `src/app/pages/<page>/`, guards/interceptors in `src/app/core/`, services in `src/app/services/`, models in `src/app/models/`, shared SCSS variables/mixins in `src/app/styles/_variables.scss` (all component styles `@use` it; path depth differs for `pages/` vs `pages/dashboard/*/`).
- Auth design ("bibliothèque numérique", deep navy/ivory/muted gold): shared tokens + `auth-page`/`app-header` mixins live in `_variables.scss`; the animated background is the `app-library-background` component (included in every auth page; JS-built books, parallax, `prefers-reduced-motion` + coarse-pointer guards). Auth pages keep `.auth-container/.auth-card/.auth-brand/.form-group/.btn-accent/.message/.link` classes. A self-contained static prototype of the same design lives in `auth-prototype/` (HTML/SCSS/JS, CSS precompiled with `node_modules\.bin\sass.cmd scss\main.scss css\main.css`). `/two-factor` is a frontend-only demo page (OTP inputs, no backend).
- Angular style budget: `anyComponentStyle` is 10 kB warning / 14 kB error (auth mixin outputs ~7 kB per page).

## Git

- Repo root is `C:\` (the whole drive is a git repo) — `git status` from this folder lists the entire disk as untracked; ignore that noise and scope git commands to this folder.
- Commit messages use conventional style (`fix:`, `feat:`, ...).