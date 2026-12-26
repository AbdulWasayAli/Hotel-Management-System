import mongoose from "mongoose";

let cachedPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!cachedPromise) {
        cachedPromise = mongoose.connect(process.env.MONGODB_URI).then((m) => {
            console.log("MongoDB Connected!!");
            return m;
        }).catch((e) => {
            cachedPromise = null;
            console.log("Connection failed due to " + e);
            throw e;
        });
    }

    return cachedPromise;
};

export default connectDB;