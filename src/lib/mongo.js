import mongoose from "mongoose";
import fs from "node:fs";

// Ensure .env.local and .env are loaded into process.env
if (!process.env.MONGO_URI) {
  const envFiles = [".env.local", ".env"];
  for (const file of envFiles) {
    if (fs.existsSync(file)) {
      try {
        if (typeof process.loadEnvFile === "function") {
          process.loadEnvFile(file);
        } else {
          const content = fs.readFileSync(file, "utf8");
          content.split("\n").forEach((line) => {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith("#")) {
              const [key, ...vals] = trimmed.split("=");
              if (key && vals.length > 0 && !process.env[key.trim()]) {
                process.env[key.trim()] = vals.join("=").replace(/(^["']|["']$)/g, "").trim();
              }
            }
          });
        }
      } catch (e) {}
    }
  }
}

const cached = globalThis.__mongooseConn || (globalThis.__mongooseConn = { conn: null, promise: null });

export async function dbConn() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn("⚠️ Warning: MONGO_URI is missing from environment variables.");
    throw new Error("MONGO_URI is missing. Please set your MongoDB connection string in .env.local.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose
      .connect(String(uri), opts)
      .then((m) => {
        console.log("Connected to MongoDB successfully!");
        return m.connection;
      })
      .catch((error) => {
        cached.promise = null;
        console.error("Error connecting to MongoDB:\n", error.message);
        throw new Error(`Failed to connect to MongoDB: ${error.message}`);
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
