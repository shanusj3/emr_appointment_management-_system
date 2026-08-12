# Enterprise EMR Appointment Management System

## Project Overview
This project is a production-ready Enterprise Electronic Medical Record (EMR) Appointment Management System built using the MERN stack (MongoDB, Express.js, React, Node.js). It supports Role-Based Access Control (RBAC) for Super Admins, Receptionists, and Doctors, allowing them to manage doctor schedules, book appointments, and maintain patient records securely.

## Folder Structure
The repository is split into two main workspaces:
- `emr_appointment_management_system_backend/`: Node.js, Express, MongoDB backend.
- `emr_appointment_management_system_frontend/`: React, Vite, Tailwind CSS frontend.

## Architecture Overview
The application follows a clean, modular monolithic architecture. 
- **Backend**: Uses a layered approach (Routes -> Controllers -> Services -> Models) ensuring separation of concerns. Controllers remain lightweight while business logic resides in Services. Mongoose handles ODM and validations.
- **Frontend**: Uses React with Vite, TanStack Router for type-safe routing, and Tailwind CSS for rapid UI development.

## Database Design
- **Users**: Stores credentials and roles (superadmin, receptionist, doctor).
- **Doctors**: Specialized collection for doctors (linked to Users), containing specialties and working days/hours.
- **Patients**: Stores patient demographics and auto-generated MRNs.
- **Appointments**: Core collection handling the bookings, linked to Doctors and Patients.
- **Departments**: Categorization for doctors.
- **AuditLogs**: Maintains an audit trail of critical actions (login, booking, cancelling).

## API Documentation
The APIs follow RESTful principles and return standardized responses:
```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {},
  "meta": {}
}
```
### Key Endpoints
- `POST /api/v1/auth/login`
- `GET /api/v1/appointments`
- `POST /api/v1/appointments`
- `PUT /api/v1/appointments/:id`
- `POST /api/v1/appointments/:id/arrive`
- `POST /api/v1/appointments/:id/cancel`

## Environment Variables
Create a `.env` file in the backend directory based on `.env.example`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/emr
JWT_SECRET=your_secret_key
UPLOAD_DIR=uploads
```

## Installation Instructions & Running the Project
1. **Backend**:
   ```bash
   cd emr_appointment_management_system_backend
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd emr_appointment_management_system_frontend
   npm install
   npm run dev
   ```

## Assumptions Made
- Super Admins manage the creation of Doctors and Receptionists (no public registration).
- A patient can be searched via a combination of Name, Mobile, and MRN using an indexed text search.

## Known Limitations & Future Improvements
- WebSockets (Socket.io) can be integrated to provide live, real-time updates on the scheduler grid across all receptionist screens.
- Additional notification modules (Email/SMS) could be added to the appointment creation pipeline.

<!-- ############### -->
