# Engineering Decisions

## Why did you choose your project architecture?
I chose a layered modular architecture (Routes -> Controller -> Service -> Model) for the backend because it provides a clean separation of concerns. It makes testing easier, keeps controllers lightweight (acting only as HTTP adapters), and centralizes business rules in services. On the frontend, React with Vite and TanStack Router was selected for type-safe routing and fast development iteration.

## How did you design your MongoDB schema?
The database is heavily normalized where necessary (e.g., Doctors, Patients, Appointments in separate collections) to prevent data duplication. However, the `Appointment` collection heavily utilizes references (`ObjectId`) to `Doctor` and `Patient`, while also denormalizing some critical fast-access fields like `patient` name and `mrn` to reduce the need for constant `populate()` calls on large list views.

## How did you prevent double booking?
Double booking is prevented at the database level using a **partial compound unique index**:
`AppointmentSchema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: { $ne: 'Cancelled' } } });`
This guarantees atomic concurrency safety. If two users book the same slot at the exact same millisecond, MongoDB will accept the first and throw a `11000 Duplicate Key Error` for the second. The backend error middleware intercepts this and returns a user-friendly `409 Conflict`.

## Which database indexes did you create and why?
- `AppointmentSchema.index({ date: 1, status: 1 })`: For fast daily filtering of appointments.
- `AppointmentSchema.index({ doctorId: 1, date: 1, status: 1 })`: To quickly load a specific doctor's daily schedule.
- `PatientSchema.index({ name: 'text', mobile: 'text', mrn: 'text' })`: To allow efficient, fast wildcard text searches on patients from the receptionist desk without full collection scans.
- `UserSchema.index({ email: 1 }, { unique: true })`: For fast login lookups and preventing duplicate accounts.

## What security measures did you implement?
- **Password Hashing**: Bcrypt is used to hash passwords before saving.
- **Authentication**: Stateless JWT tokens for authentication (access and refresh tokens).
- **Cookies**: Tokens are delivered via `httpOnly` cookies to prevent XSS attacks.
- **Authorization**: Custom RBAC middleware (`authorizeRoles`) protects APIs based on user roles (Super Admin, Receptionist, Doctor).
- **Input Validation**: Ensuring malicious payloads are rejected.

## What performance optimizations did you apply?
- **Database**: Extensively used indexes to avoid `COLLSCAN` (collection scans) during schedule lookups.
- **API Responses**: Standardized JSON responses with Mongoose `skip`/`limit` pagination applied strictly at the database query level to prevent loading massive arrays into Node.js memory.
- **Frontend**: Used caching through our data hooks to reduce redundant network requests and component memoization where appropriate to avoid unnecessary React re-renders.

## If this application needed to support millions of appointments, what architectural changes would you make?
1. **Caching**: Implement a Redis cache layer for read-heavy operations, such as "available slots for a doctor", invalidating the cache only when a booking occurs.
2. **Database Sharding**: Shard the `Appointments` collection by `departmentId` or `date` if the collection grows beyond the limits of a single replica set.
3. **Microservices**: Split the monolithic backend into smaller services (e.g., Auth Service, Patient Service, Scheduling Service) to scale them independently.
4. **Message Queue**: Use RabbitMQ or Kafka for asynchronous tasks (e.g., sending email/SMS confirmations, generating audit logs) so the main HTTP thread isn't blocked.
