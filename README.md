# Pasientweb

En React/TypeScript-klient og ASP.NET Core API for å administrere pasienter og tilknyttede tilstander. API-et bruker SQLite lokalt og Microsoft Entra ID for autentisering.

## Forutsetninger

- .NET SDK 11
- Node.js 20 eller nyere

## Kjøre lokalt

Start API-et fra prosjektmappen med HTTPS-profilen:

```sh
cd backend/PatientApi
dotnet run --launch-profile https
```

API-et kjører da på `https://localhost:7265`.

Start frontend i en egen terminal:

```sh
cd frontend
npm install
npm run dev
```

Klienten kjører da på `http://localhost:5173`.

## Innlogging

Applikasjonen bruker Microsoft Entra ID for autentisering. Det er aktivert self-service sign-up, slik at du kan opprette en egen testkonto uten invitasjon.

1. Klikk på Logg inn i applikasjonen.
2. Velg Opprett konto.
3. Opprett en midlertidig e-postadresse, for eksempel via temp-mail.org.
4. Bruk e-postadressen til å registrere en ny konto, og følg instruksjonene.
5. Når registreringen er fullført, blir du sendt tilbake til applikasjonen.

## API

API-basestien er `/api`. Alle endepunkter krever et gyldig access token med
`access_as_user`-scope.

- `GET /api/patients` – hent pasienter
- `POST /api/patients` – opprett pasient
- `GET /api/patients/{id}` – hent pasient
- `PUT /api/patients/{id}/conditions` – erstatt pasientens tilstander
- `DELETE /api/patients/{id}` – slett pasient
- `GET /api/conditions` – hent tilgjengelige tilstander

## Tester og kvalitetskontroller

Kjør backend-testene fra repository-roten:

```sh
dotnet test patient-web.slnx
```

Kjør frontend-testene, bygg og lint fra `frontend/`:

```sh
npm test
npm run build
npm run lint
```
