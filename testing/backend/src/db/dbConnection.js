import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

// --function to connect to db
const connectDB = (uri) => {
    mongoose
        .connect(uri, {
            dbName: 'krishiyug',
            tls: true,
            tlsAllowInvalidCertificates: false,
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        })
        .then((data) => {
            console.log(`✅ Connected to MongoDB Atlas: ${data.connection.host}`);
        })
        .catch((err) => {
            console.error('❌ MongoDB connection failed:', err.message);
            console.error('   Check your MONGO_URI and ensure your IP is whitelisted on Atlas.');
            // Don't throw — let the server stay alive so health checks still work
            // The server will retry Mongoose operations and log DB errors per request
        });

    // Handle disconnection events
    mongoose.connection.on('disconnected', () => {
        console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
        console.log('✅ MongoDB reconnected.');
    });
};

export { connectDB };