const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');


  const Consultation = sequelize.define(
    'Consultation',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      dailySlotId: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          'scheduled',
          'in_progress',
          'completed',
          'cancelled'
        ),
        defaultValue: 'scheduled',
      },

      notes: {
        type: DataTypes.JSON,
        defaultValue: {},
      },

    },
    {
      tableName: 'consultations',
      underscored: false,
      timestamps: true
    }
  );

module.exports=Consultation