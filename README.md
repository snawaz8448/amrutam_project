# amrutam_project

Node.js · Express · Sequelize · MySQL · Redis · JWT · Modular Monolith

A production-grade backend for telemedicine — supporting multi-branch operations, doctor availability, cinema-style time-slot booking, consultations, prescriptions, payments, and admin analytics.

📌 Features

User Management (Patient, Doctor, Admin, Branch Manager)
Multi-Branch Architecture
Profile Management
Doctor Module + Charges
Static Time Slots
Doctor Daily Slots (Cinema Seat Style)
Atomic Booking with Row Locks
Consultation Lifecycle
Prescription Module
Payment (Paypal)
Admin Analytics (Users, Revenue, Bookings, Doctors)
JWT Authentication + Role-Based Access
Idempotency for Booking & Payments
Fully Modular Folder Structure

🏗 Architecture Overview
The system is inspired by INOX Cinema Booking Architecture:

INOX Model	Amrutam Mapping
Branches	Amrutam Branches
Screens	Doctors
Seats	Time Slots
Show Schedule	Doctor Daily Availability
Ticket Booking	Consultation Booking
Payment Gateway	Razorpay/Stripe

This gives:
Predictable slot layout
Concurrency-safe booking (no double booking)
Easy multi-branch scalability
Clear branch-wise analytics

📁 Folder Structure
src/
  app/
    auth/
    users/
    profile/
    doctors/
    doctor_charge/
    timeslot/
    doctor_daily_slot/
    booking/
    consultation/
    payments/
    prescriptions/
    admin_analytics/
  middleware/
  database/
  utils/
index.js

🔐 Authentication

JWT Access + Refresh Tokens
Password encrypted using bcrypt
Role Based Authorization
Branch Manager & Doctor middleware
Admin-only routes

🗄 Database

MySQL + Sequelize ORM

Key Models:

User
Profile
Doctor
DoctorCharge
TimeSlot
DoctorDailySlot
Booking
Consultation
Prescription
Payment
Branch (optional extension)
Transactional integrity ensures:
Slot locking
Idempotent writes
Zero double-booking

🔁 Booking Flow (Atomic)

Patient selects doctor + date + slot
System locks the row (SELECT … FOR UPDATE)
If slot available → mark booked
Create booking
Create consultation placeholder
Commit transaction


📊 Admin Analytics

The admin panel can view:
Total Users
Doctor Count
Booking Trends
Consultation Stats
Revenue (7 days / 30 days)
Payment Success Rates
Branch performance metrics
Top doctors
Slot utilization



#FULL API LIST – AMRUTAM TELEMEDICINE BACKEND

(All endpoints versioned: /api/v1/...)

🔐 AUTH APIs 

POST /api/v1/auth/signup
POST /api/v1/auth/signin
POST /api/v1/auth/refresh-token
POST /api/v1/auth/update
PUT /api/v1/auth/changepassword
POST /api/v1/auth/forgotpassword
POST /api/v1/auth/resetpassword
GET /api/v1/auth/logout
GET /api/v1/auth/verifyemail

👤 USER APIs 

GET /api/v1/users/getallusers
GET /api/v1/users/getuser/:id
POST /api/v1/users/adduser
POST /api/v1/users/addupdateuser/:id
POST /api/v1/users/deleteuser/:id

🧑‍💼 PROFILE APIs 

GET /api/v1/profile/me
PUT /api/v1/profile/me
GET /api/v1/profile/all
GET /api/v1/profile/:userId
PUT /api/v1/profile/me (Address update)

⚕️ DOCTOR APIs

GET /api/v1/doctors/me
PUT /api/v1/doctors/my
GET /api/v1/doctors/all
GET /api/v1/doctors/:id
PUT /api/v1/doctors/:id

💰 DOCTOR CHARGE APIs 

POST /api/v1/doctor-charge/my
GET /api/v1/doctor-charge/my
GET /api/v1/doctor-charge/doctor/:id
GET /api/v1/doctor-charge/all
POST /api/v1/doctor-charge/my (update)

🕒 DOCTOR DAILY SLOTS APIs (Time-Slot System) 

POST /api/v1/doctor-daily-slots/set-availability
GET /api/v1/doctor-daily-slots/doctor/:id/:date
GET /api/v1/doctor-daily-slots/patient/:id/:date
POST /api/v1/doctor-daily-slots/reset
GET /api/v1/doctor-daily-slots/schedule

🎫 BOOKING APIs (Cinema-style Booking) 

POST /api/v1/bookings/create
GET /api/v1/bookings/my
GET /api/v1/bookings/doctor
POST /api/v1/bookings/cancel/:id
GET /api/v1/bookings/:id

🩺 CONSULTATION APIs 

PUT /api/v1/consultations/start/:id
PUT /api/v1/consultations/complete/:id
GET /api/v1/consultations/my
GET /api/v1/consultations/doctor
GET /api/v1/consultations/doctor/today

💳 PAYMENT APIs 

POST /api/v1/payments/create-order
POST /api/v1/payments/verify
GET /api/v1/payments/my
GET /api/v1/payments/doctor
GET /api/v1/payments/all

📄 PRESCRIPTIONS APIs 

POST /api/v1/prescriptions/create
GET /api/v1/prescriptions/by-consultation/:id
GET /api/v1/prescriptions/my
GET /api/v1/prescriptions/doctor
PUT /api/v1/prescriptions/update/:id

🎯 All APIs Covered

This is the full, complete API list for:

✔ Auth
✔ Users
✔ Profile
✔ Doctors
✔ Doctor Charges
✔ Time Slots
✔ Doctor Daily Slots
✔ Bookings (Atomic + Locking)
✔ Consultations
✔ Payments
✔ Prescriptions

Generate payment order

This guarantees concurrency safety.
