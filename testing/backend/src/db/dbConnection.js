import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

// --function to connect to db
const connectDB = (uri = 'mongodb://127.0.0.1:27017/krishiyug') => {
    const isLocal = uri.includes('localhost') || uri.includes('127.0.0.1');
    const options = {
        dbName: 'krishiyug',
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
    };
    if (!isLocal) {
        options.tls = true;
        options.tlsAllowInvalidCertificates = false;
    }
    mongoose
        .connect(uri, options)
        .then((data) => {
            console.log(`✅ Connected to MongoDB: ${data.connection.host}`);
        })
        .catch((err) => {
            console.error('❌ MongoDB connection failed:', err.message);
            console.error('   Check your MONGO_URI or start local MongoDB service.');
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