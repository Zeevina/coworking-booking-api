--Coworking Booking API--

--Kort beskrivning om projektet--
En rumsbokningsapp för arbetsplatser där användare ska på ett säkert sätt kunna logga in med JWT-token. En person ska kunna registrera sig, se rum och bokningshantering.

Projektet fokuserar endast på backend och säkerhetsfunktioner, databaslagring, hashing av lösenord, RBAC, realtidskommunikation med SocketIO, temporär minneslagring för rumsinformation med Redis, felhantering samt loggning med Winston.


--Roller--
Users:
- Läsbehörighet med begränsad behörighet att skapa, ändra och ta bort sina egna bokningar
- Kan ej se andra Users
- Kan hämta alla och specifika rum
- Kan hämta och se enbart sina bokningar
- Kan även ändra och ta bort sina bokningar

Admin:
- Kan göra allt en User kan med utökad CRUD-behörighet
- Till skillnad från en vanlig User kan en Admin se andra Users, men även ändra och ta bort
- Skapa och hantera rum
- Skapa och hantera bokningar
- Hantera användare
- Kan dock inte radera sitt egna konto


--Endpoints--
- GET  /                   (visar välkommen-text)

- POST /login              (logga in som user/admin) - {"username" , "password"}
- POST /register           (skapa ny användare - default "User", admin kan ändra andra användares roller till "User" eller "Admin") - {"username" , "password"}
  
- GET /users               (hämtar alla användare, kräver adminbehörighet)
- GET /users/:id           (hämtar specifik användare, kräver adminbehörighet)
- PUT /users/:id           (uppdaterar specifik användare) - {"username" , "role (Admin/User)"}
- DELETE /users/:id        (raderar specifik användare - får ej ha bokningar - Admin kan inte ta bort sitt egna konto)

- GET /rooms               (hämtar alla rum - kopplad med redis)
- GET /rooms/:id           (hämtar specifikt rum)
- POST rooms/              (skapa nytt rum) {"name" , "capacity", "type(Conference/Workspace)"} <- "name" && "type" = sträng | "capacity" = number
- DELETE rooms/:id         (raderar ett rum - inga bokningar får vara kopplade till rummet - endast Admin kan ta bort)

- GET /bookings           (hämtar alla bokningar - vanlig användare kan endast se sina bokningar, admin ser alla)
- GET /bookings/:id       (hämtar specifick bokning - för vanlig users krävs ägarskap av bokningen, admin har behörighet att hämta alla)
- POST /bookings          (rumsbokning kopplas mot inloggad användare) - {"roomId" , "startTime: YYYY-MM-DD", "endTime: YYYY-MM-DD"}
- PUT /bookings/:id       (uppdaterar bokning - User kan ändra sina, Admin kan ändra allas) {"roomId" , "startTime: YYYY-MM-DD", "endTime: YYYY-MM-DD"}
- DELETE /bookings/:id    (tar bort bokning - User kan ta bort sina, Admin kan ta bort allas)


--Nämnvärda dependencies--
- Luxon-bibliotek för hantering av tid- och datumformat
- Redis för hantering av temporär lagring av data - GET /rooms lagras temporärt i 120s i cachade minnet
- Socket.IO för realitdskommunikation mellan klient och server så att användare kan se när någon bokar rum, ändrar en bokning eller tar bort en
- Winston loggning
- Felhantering genom middleware

- Deployment med render

- Postman för manuella funktionstester


--Installation och uppstart av projektet
Node.js version 22.19.0

Installation av Depencies
- npm ci

Skapa .env-fil i projektets rotmapp med:
- MONGO_URI
- JWT_SECRET
- REDIS_URL
- PORT

Applikationen går att starta med:
npm start
npm run dev
