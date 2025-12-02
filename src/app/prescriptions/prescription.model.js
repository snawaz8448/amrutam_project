const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');   

  const Prescription = sequelize.define(
    'Prescription',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      consultationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      content: {
        // medicines, dosage, instructions
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: {},
      },

      attachments: {
        // store URLs of PDFs/images stored in S3/GCS/etc
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
      },

      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      }

    },
    {
      tableName: 'prescriptions',
      underscored: false,
      timestamps: true,}
  );

  module.exports =   Prescription;
