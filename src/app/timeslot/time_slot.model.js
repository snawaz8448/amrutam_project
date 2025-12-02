const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');

  const TimeSlot = sequelize.define(
    'TimeSlot',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      startTime: {
        type: DataTypes.TIME,
        allowNull: false,
      },

      endTime: {
        type: DataTypes.TIME,
        allowNull: false,
      },
    },
    {
      tableName: 'time_slots',
      underscored: false,
      timestamps: false
    }
  );

    module.exports = TimeSlot;



`INSERT INTO time_slots (start_time, end_time) VALUES
("09:00:00", "09:30:00"),
("09:30:00", "10:00:00"),
("10:00:00", "10:30:00"),
("10:30:00", "11:00:00"),
("11:00:00", "11:30:00"),
("11:30:00", "12:00:00"),
("12:00:00", "12:30:00"),
("12:30:00", "13:00:00"),

-- LUNCH BREAK (13:00 to 14:00) SKIPPED --

("14:00:00", "14:30:00"),
("14:30:00", "15:00:00"),
("15:00:00", "15:30:00"),
("15:30:00", "16:00:00"),
("16:00:00", "16:30:00"),
("16:30:00", "17:00:00"),
("17:00:00", "17:30:00"),
("17:30:00", "18:00:00");
`

// it goes constant for each  doctors