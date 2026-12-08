# MediSlot Clinic Appointment Booking System

MediSlot is a React and Express appointment booking demo backed by MongoDB and Mongoose. The app has patient login, appointment booking and tracking, plus a lazily loaded doctor workspace.

## Project structure

```text
frontend/  Vite, React, React Router
backend/   Express API, Mongoose models, auth middleware, cache and event listener
```

## Requirements and local setup

- Node.js 20 or later and npm
- MongoDB local service or a MongoDB Atlas connection string

1. Create a database named `medislot` (or change the URI below).
2. Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT`.
3. From `backend/`, run `npm install`, `npm run seed`, then `npm start`. The API starts at `http://localhost:5000` by default. `npm run seed` creates three doctors, one unavailable.
4. Copy `frontend/.env.example` to `frontend/.env`. Set `VITE_API_URL=http://localhost:5000/api/v1` if the API uses another host or port.
5. From `frontend/`, run `npm install` and `npm run dev`; open the URL printed by Vite.

Never commit either `.env` file. The frontend currently expects a patient account to be created through `POST /api/v1/auth/register`. For a doctor account, create a User with `role: "doctor"` directly in MongoDB and a Doctor record with the same name; doctor appointment lookup matches those names.

## API overview

All endpoints use the `/api/v1` prefix. The main routes are registration, login, doctor listing and availability toggle, appointment creation, the patient's appointment list, doctor appointment list, appointment cancellation, and doctor status progression. Protected routes use Bearer JWTs. Password hashes are excluded from API responses.

The API reaches **Richardson Maturity Model Level 2**: it uses resource-oriented URLs and HTTP verbs/status codes for operations. It does not use hypermedia controls to reach Level 3.

## Lazy bundle measurement (Task 2)

Record the main JavaScript bundle size from `dist/assets/*.js` after running `npm run build` for each version. Keep the source and build output from before lazy loading if you need to make an honest baseline measurement.

| Build | Main JS bundle size | DoctorPanel separate chunk |
|---|---:|---|
| Before `React.lazy` | 198.43 kB (64.33 kB gzip) | No |
| After `React.lazy` | 197.83 kB (64.49 kB gzip) | Yes: 2.07 kB (0.95 kB gzip) |

Measured with Vite 6.4.6, React 18.3.1 and React Router 7.18.7. The before measurement was built temporarily with a static DoctorPanel import; the route was then restored to `React.lazy`. Capture the build output and a browser Network panel under Slow 3G. The DoctorPanel chunk should appear only after navigating to `/doctor`.

## Doctor list cache measurements (Task 5)

GET `/api/v1/doctors` caches the MongoDB result for 60 seconds. The response includes `X-Cache: MISS` on the database read and `X-Cache: HIT` on a cache read. Record six Postman measurements below; do not use sample numbers as evidence.

| Request | Response time (ms) | X-Cache |
|---|---:|---|
| MISS 1 | _Record_ | MISS |
| MISS 2 | _Record_ | MISS |
| MISS 3 | _Record_ | MISS |
| **MISS average** | _Calculate_ | |
| HIT 1 | _Record_ | HIT |
| HIT 2 | _Record_ | HIT |
| HIT 3 | _Record_ | HIT |
| **HIT average** | _Calculate_ | |

Interpretation: _Compare your measured averages and state what the difference suggests about cache benefit._

## Event-driven reminder

After a successful appointment write, the API sends its 201 response and schedules an `appointment-booked` event. The reminder listener simulates SMS delivery for two seconds and logs start and completion timestamps. Capture the terminal output to show the request logger's POST line before `[REMINDER] done`.

## Scaling analysis (Task 5)

With three processes, each `node-cache` is private, so one instance can return stale doctor availability after another instance updates MongoDB; replace it with shared Redis and invalidate the shared key. An in-process EventEmitter reaches only listeners in the process that received the request; publish a durable job to a shared queue such as Redis Streams or RabbitMQ and let workers process it. Two instances can both pass the read-then-write slot clash check at once; enforce uniqueness atomically in MongoDB (for example, a reservation/slot collection with a unique doctor/date/time key, including a safe cancellation/rebooking design). Stateless API instances should keep request state in shared services and rely on database constraints for cross-instance correctness.

## Evidence and final submission checklist

The exam requires a report named `[RollNo]_SetB_Report.pdf`, screenshots of the appointments UI, successful and conflicting booking requests, lazy bundle and Network behavior, cache headers, reminder ordering, and a saved MongoDB appointment. Add your real measurements and screenshots before producing the PDF. Submit the public repository URL and final commit SHA with the report using the faculty Google Form. The repository name is `itue301-exam-[roll-number]-[batch]`.
