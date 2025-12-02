const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');


const Doctor = sequelize.define('Doctor', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    specialties: {
        type: DataTypes.JSON,
        allowNull: true
    },
    bio: {
        type: DataTypes.TEXT
    },
    experience:{
        type:DataTypes.INTEGER,
        allowNull:false,    
        defaultValue:1
    }
}, {
    tableName: 'doctors',
    underscored: false,
    timestamps: true
});


module.exports = Doctor;