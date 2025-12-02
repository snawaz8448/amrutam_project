const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');

  const DoctorDailySlot = sequelize.define(
    'DoctorDailySlot',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      slotId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM('available', 'unavailable', 'booked' , 'cancelled' , 'pending'),
        defaultValue: 'unavailable'
      },
    },
    {
      tableName: 'doctor_daily_slots',
      underscored: false,
      timestamps: true,
     
    }
  );

    module.exports = DoctorDailySlot;



// predict 7 days slots for each doctor on daily basis availability i assume doctors are avail all days except holidays
// each slot status will be unavailable by default , doctor can change it to available or booked based on his availability
// each slot will have reference of time_slot table for start and end time
// when a booking is made slot status will be changed to booked
// if booking is cancelled slot status will be changed to available
// doctor can also mark a slot as unavailable if he is not available on that day/time
// this table will help in managing doctor availability on daily basis
