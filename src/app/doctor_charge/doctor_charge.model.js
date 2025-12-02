const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database')

  const DoctorCharge = sequelize.define(
    'DoctorCharge',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement:true,
        allowNull:false
      },

      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true
      },

      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'INR',
      },

      chargeType: {
        // optional: normal fees, video-call fees, follow-up fees
        type: DataTypes.ENUM('consultation', 'followup', 'online'),
        defaultValue: 'consultation'
      }
    },
    {
      tableName: 'doctor_charges',
      underscored: false,
      timestamps: true,
    }
  );

  module.exports=DoctorCharge