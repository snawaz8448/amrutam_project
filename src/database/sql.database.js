const { Sequelize } = require('sequelize');


const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER, 
    process.env.DB_PASS, 
    {
    host: process.env.DB_HOST,
    dialect: 'mysql',
     pool: {
      max: 15,      
      min: 0,
      acquire: 30000, 
      idle: 10000    
    },
    logging: true    // Disable logging if you want a cleaner console
}
);

sequelize.authenticate()
    .then(() => console.log('Database Connected'))
    .catch(err => console.error('Error:', err));

module.exports = sequelize;
