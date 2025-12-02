const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        validate: { isEmail: true }
    },
    phone: { type: DataTypes.STRING },
    password: { type: DataTypes.STRING },
    role: {
        type: DataTypes.ENUM('patient', 'doctor', 'admin'),
        defaultValue: 'patient'
    },
    mfaEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: {
        type: DataTypes.ENUM('active', 'inactive', 'suspended'),
        defaultValue: 'inactive'
    }
}, {
    tableName: 'users',
    timestamps: true,
    underscored: false
});


module.exports = User;