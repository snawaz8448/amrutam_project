const { DataTypes } = require('sequelize');
const sequelize = require('../../database/sql.database')


  const Payment = sequelize.define(
    'Payment',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement:true,
        allowNull:false
      },

      bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      consultationId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'INR',
      },

      paymentMethod: {
        // UPI, CARD, WALLET, NETBANKING, STRIPE, RAZORPAY, CASHFREE
        type: DataTypes.STRING,
        allowNull: true,
      },

      provider: {
        // razorpay, stripe, cashfree, internal
        type: DataTypes.STRING,
        allowNull: true,
      },

      providerOrderId: {
        // Razorpay Order ID or Stripe Payment Intent ID
        type: DataTypes.STRING,
        allowNull: true,
      },

      providerPaymentId: {
        // Razorpay Payment ID or Stripe Charge ID
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
      },

      status: {
        type: DataTypes.ENUM(
          'pending',      // order created but not paid
          'processing',   // gateway callback received
          'succeeded',    // payment successful
          'failed',       // payment failed
          'refunded'      // refunded after success
        ),
        defaultValue: 'pending',
      },

      receipt: {
        // invoice, PDF receipt, URL, OR gateway metadata
        type: DataTypes.JSON,
        defaultValue: {},
      },

      metadata: {
        type: DataTypes.JSON,
        defaultValue: {},
      },

      idempotencyKey: {
        // To prevent double-charging patient
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
      },

    },
    {
      tableName: 'payments',
      underscored: false,
      timestamps: true
    }
  );

  module.exports=Payment
