const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');

  const Booking = sequelize.define(
    'Booking',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
        // FK from time_slots
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      dailySlotId: {
        // FK from doctor_daily_slots, the actual booked row
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      consultationId: {
        // Filled after consultation is created
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          'pending',     // slot locked - booking created
          'confirmed',   // consultation created
          'cancelled'    // cancelled by patient or doctor
        ),
        defaultValue: 'pending',
      },

      idempotencyKey: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
      },

    },
    {
      tableName: 'bookings',
      underscored: false,
      timestamps: true,
    }
  );


    module.exports = Booking;