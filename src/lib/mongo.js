import mongoose from "mongoose";

const cached = globalThis.__mongooseConn || (globalThis.__mongooseConn = { conn: null, promise: null });

export async function dbConn() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    return null;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(String(uri))
      .then((m) => {
        console.log("connected to db successfully!");
        return m.connection;
      })
      .catch((error) => {
        cached.promise = null;
        console.log("Error in db connection :\n" + error);
        return null;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
