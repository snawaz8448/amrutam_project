const userModel = require('../app/users/user.model');
const profileModel = require('../app/profile/profile.model');
const doctorModel = require('../app/doctors/doctor.model');
const doctorChargeModel = require('../app/doctor_charge/doctor_charge.model');

const timeSlotModel = require('../app/timeslot/time_slot.model');
const doctorDailySlotModel = require('../app/doctor_daily_slot_model/doctor_daily_slot_model.model');

const bookingModel = require('../app/booking/booking.model');
const Consultation = require('../app/consultation/consultstion.model');

const paymentModel = require('../app/payments/payment.model');
const prescriptionsModel = require('../app/prescriptions/prescription.model');

// const auditLogModel = require('../app/audit/audit.model');


/* ------------------------------------------------------------------
   USER ↔ PROFILE  (1:1)
------------------------------------------------------------------ */
userModel.hasOne(profileModel, {
    foreignKey: 'userId',
    as: 'profile',
    onDelete: 'CASCADE'
});
profileModel.belongsTo(userModel, {
    foreignKey: 'userId',
    as: 'user'
});


/* ------------------------------------------------------------------
   USER ↔ DOCTOR  (1:1)
------------------------------------------------------------------ */
userModel.hasOne(doctorModel, {
    foreignKey: 'userId',
    as: 'doctor',
    onDelete: 'CASCADE'
});
doctorModel.belongsTo(userModel, {
    foreignKey: 'userId',
    as: 'user'
});


/* ------------------------------------------------------------------
   DOCTOR ↔ DOCTOR CHARGES (1:1)
------------------------------------------------------------------ */
doctorModel.hasOne(doctorChargeModel, {
    foreignKey: 'doctorId',
    as: 'charge',
    onDelete: 'CASCADE'
});
doctorChargeModel.belongsTo(doctorModel, {
    foreignKey: 'doctorId',
    as: 'doctor'
});


/* ------------------------------------------------------------------
   GLOBAL TIME SLOTS ↔ DOCTOR DAILY SLOTS (1:N)
------------------------------------------------------------------ */
timeSlotModel.hasMany(doctorDailySlotModel, {
    foreignKey: 'slotId',
    as: 'doctorSlots'
});
doctorDailySlotModel.belongsTo(timeSlotModel, {
    foreignKey: 'slotId',
    as: 'slot'
});


/* ------------------------------------------------------------------
   DOCTOR ↔ DOCTOR DAILY SLOTS (1:N)
------------------------------------------------------------------ */
doctorModel.hasMany(doctorDailySlotModel, {
    foreignKey: 'doctorId',
    as: 'dailySlots'
});
doctorDailySlotModel.belongsTo(doctorModel, {
    foreignKey: 'doctorId',
    as: 'doctor'
});


/* ------------------------------------------------------------------
   PATIENT (USER) ↔ BOOKINGS (1:N)
------------------------------------------------------------------ */
userModel.hasMany(bookingModel, {
    foreignKey: 'patientId',
    as: 'patientBookings'
});
bookingModel.belongsTo(userModel, {
    foreignKey: 'patientId',
    as: 'patient'
});


/* ------------------------------------------------------------------
   DOCTOR ↔ BOOKINGS (1:N)
------------------------------------------------------------------ */
doctorModel.hasMany(bookingModel, {
    foreignKey: 'doctorId',
    as: 'doctorBookings'
});
bookingModel.belongsTo(doctorModel, {
    foreignKey: 'doctorId',
    as: 'doctor'
});


/* ------------------------------------------------------------------
   DOCTOR DAILY SLOT ↔ BOOKING (1:1)
------------------------------------------------------------------ */
doctorDailySlotModel.hasOne(bookingModel, {
    foreignKey: 'dailySlotId',
    as: 'booking'
});
bookingModel.belongsTo(doctorDailySlotModel, {
    foreignKey: 'dailySlotId',
    as: 'dailySlot'
});


/* ------------------------------------------------------------------
   TIME SLOT ↔ BOOKING (1:N)
------------------------------------------------------------------ */
timeSlotModel.hasMany(bookingModel, {
    foreignKey: 'slotId',
    as: 'slotBookings'
});
bookingModel.belongsTo(timeSlotModel, {
    foreignKey: 'slotId',
    as: 'slot'
});


/* ------------------------------------------------------------------
   BOOKING ↔ CONSULTATION (1:1)
------------------------------------------------------------------ */
bookingModel.hasOne(Consultation, {
    foreignKey: 'bookingId',
    as: 'consultation'
});
Consultation.belongsTo(bookingModel, {
    foreignKey: 'bookingId',
    as: 'booking'
});


/* ------------------------------------------------------------------
   DOCTOR ↔ CONSULTATION (1:N)
------------------------------------------------------------------ */
doctorModel.hasMany(Consultation, {
    foreignKey: 'doctorId',
    as: 'doctorConsultations'
});
Consultation.belongsTo(doctorModel, {
    foreignKey: 'doctorId',
    as: 'doctor'
});


/* ------------------------------------------------------------------
   PATIENT ↔ CONSULTATION (1:N)
------------------------------------------------------------------ */
userModel.hasMany(Consultation, {
    foreignKey: 'patientId',
    as: 'patientConsultations'
});
Consultation.belongsTo(userModel, {
    foreignKey: 'patientId',
    as: 'patient'
});


/* ------------------------------------------------------------------
   CONSULTATION ↔ PRESCRIPTIONS (1:N)
------------------------------------------------------------------ */
Consultation.hasMany(prescriptionsModel, {
    foreignKey: 'consultationId',
    as: 'prescriptions'
});
prescriptionsModel.belongsTo(Consultation, {
    foreignKey: 'consultationId',
    as: 'consultation'
});


/* ------------------------------------------------------------------
   PAYMENT ↔ BOOKING (1:1)
------------------------------------------------------------------ */
bookingModel.hasOne(paymentModel, {
    foreignKey: 'bookingId',
    as: 'payment'
});
paymentModel.belongsTo(bookingModel, {
    foreignKey: 'bookingId',
    as: 'booking'
});


/* ------------------------------------------------------------------
   PAYMENT ↔ CONSULTATION (1:1)
------------------------------------------------------------------ */
Consultation.hasOne(paymentModel, {
    foreignKey: 'consultationId',
    as: 'paymentDetails'
});
paymentModel.belongsTo(Consultation, {
    foreignKey: 'consultationId',
    as: 'consultation'
});


/* ------------------------------------------------------------------
   USER ↔ PAYMENT (1:N) – patient payments
------------------------------------------------------------------ */
userModel.hasMany(paymentModel, {
    foreignKey: 'patientId',
    as: 'patientPayments'
});
paymentModel.belongsTo(userModel, {
    foreignKey: 'patientId',
    as: 'patient'
});


/* ------------------------------------------------------------------
   DOCTOR ↔ PAYMENT (1:N)
------------------------------------------------------------------ */
doctorModel.hasMany(paymentModel, {
    foreignKey: 'doctorId',
    as: 'doctorPayments'
});
paymentModel.belongsTo(doctorModel, {
    foreignKey: 'doctorId',
    as: 'doctor'
});


/* ------------------------------------------------------------------
   AUDIT LOG ↔ USER (1:N)
------------------------------------------------------------------ */
// userModel.hasMany(auditLogModel, {
//     foreignKey: 'actorId',
//     as: 'auditLogs'
// });
// auditLogModel.belongsTo(userModel, {
//     foreignKey: 'actorId',
//     as: 'actor'
// });


module.exports = {
    userModel,
    profileModel,
    doctorModel,
    doctorChargeModel,
    timeSlotModel,
    doctorDailySlotModel,
    bookingModel,
    Consultation,
    paymentModel,
    prescriptionsModel,
    // auditLogModel
};
