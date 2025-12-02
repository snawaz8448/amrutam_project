const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: './config.env' });
const NODE_ENV = process.env.NODE_ENV || 'local';
const envPath = path.resolve(__dirname, `env/${NODE_ENV}.env`);
dotenv.config({ path: envPath });


const userRoute= require('./src/app/users/user.route');
const authRoute=require('./src/app/auth/auth.route')

const profileRoute = require('./src/app/profile/profile.route');
const doctorRoute = require('./src/app/doctors/doctor.route');
const doctorChargeRoute = require('./src/app/doctor_charge/doctor_charge.route');

const doctorDailySlotRoute = require('./src/app/doctor_daily_slot_model/doctor_daily_slot_model.route');

const bookingRoute = require('./src/app/booking/booking.route');
const consultationRoute = require('./src/app/consultation/consultstion.route');

const paymentRoute = require('./src/app/payments/payment.route');
const prescriptionsRoute = require('./src/app/prescriptions/prescription.route');

const adminAnalyticsRoute = require('./src/app/admin_analytics/admin_analytics.route')

// Load associations 
require("./src/database/sequalize.association");   

const bodyParser = require("body-parser");

const port = process.env.PORT || 3000;
const express = require('express');
const cors = require('cors');
const ratelimit = require('express-rate-limit');


let limiter = ratelimit.rateLimit({
    max: 10000,
    windowMs: 60 * 60 * 1000, // 1 hour
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    message: 'we have recieved too many requests from this time IP , please try after one  hour '
});
const cookieParser = require('cookie-parser');

const app = express();
app.use(cors());        
app.use(cookieParser());
app.use(bodyParser.json({ limit: "10mb" }));

app.use('/api', limiter);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));



// database connection
const DB=require('./src/database/sql.database');

/* -------------------------------------------
   ROUTE MOUNTING (API Versioned - v1)
------------------------------------------- */

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/users', userRoute);
app.use('/api/v1/profile', profileRoute);

app.use('/api/v1/doctors', doctorRoute);
app.use('/api/v1/doctor-charge', doctorChargeRoute);

app.use('/api/v1/doctor-daily-slots', doctorDailySlotRoute);

app.use('/api/v1/bookings', bookingRoute);
app.use('/api/v1/consultations', consultationRoute);

app.use('/api/v1/admin/analytics', adminAnalyticsRoute);

app.use('/api/v1/payments', paymentRoute);
app.use('/api/v1/prescriptions', prescriptionsRoute);
app.get('/get', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to amrutam API!"
    });
});





//sync database
DB.sync({ force: false }) 
  .then(() => console.log('✅ Database Synced & Tables Created'))
.catch(err => console.error('❌ Sync Error:', err));





const server = app.listen(port, (req, res) => {
    console.log('server has started' + '  ' + port)
}) 

process.on('uncaughtException', err => {
    console.error('❌ Uncaught Exception:', err);
});

process.on('unhandledRejection', err => {
    console.error('❌ Unhandled Rejection:', err);
});
