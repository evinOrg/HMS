import mongoose from "mongoose"
import bcryptjs from "bcryptjs"
import Admin from "./models/admin.model.js"
import dotenv from "dotenv"

dotenv.config()

const seedAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI)
        console.log("MongoDB connected for seeding...")

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email: "admin@gmail.com" })

        if (existingAdmin) {
            console.log("Admin already exists in database")
            await mongoose.connection.close()
            return
        }

        // Hash the password
        const hashedPassword = bcryptjs.hashSync("admin", 10)

        // Create new admin
        const newAdmin = new Admin({
            name: "Hospital Admin",
            email: "admin@gmail.com",
            password: hashedPassword,
            role: "admin",
            isActive: true,
        })

        // Save to database
        await newAdmin.save()
        console.log("Admin created successfully!")
        console.log("Email: admin@gmail.com")
        console.log("Password: admin")

        await mongoose.connection.close()
        console.log("Database connection closed")
    } catch (error) {
        console.error("Error seeding admin:", error.message)
        process.exit(1)
    }
}

seedAdmin()
