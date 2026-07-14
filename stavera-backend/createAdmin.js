// Run this once to create the Stavera admin account
// Usage: node createAdmin.js
// Run from inside stavera-backend/ folder

import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from './models/User.js'

dotenv.config()

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ MongoDB connected')

    // Check if admin already exists
    const existing = await User.findOne({ role: 'admin' })
    if (existing) {
      console.log('⚠️  Admin already exists:', existing.email)
      console.log('Delete it first if you want to recreate it.')
      process.exit(0)
    }

    // Create the admin user
    const admin = await User.create({
      fullName: 'Muhammad Ajmal Aliyu',
      email: 'admin@stavera.ng',
      phone: '08029609876',
      password: 'Stavera@Admin2025',  // Change this after first login!
      role: 'admin',
      isVerified: true,
      isActive: true,
    })

    console.log('\n🎉 Admin account created successfully!')
    console.log('─────────────────────────────────')
    console.log('  Email:    admin@stavera.ng')
    console.log('  Password: Stavera@Admin2025')
    console.log('  Role:     admin')
    console.log('─────────────────────────────────')
    console.log('⚠️  IMPORTANT: Change your password after first login!')
    console.log('\nNow sign in at localhost:5173 with these credentials.')
    console.log('You will be redirected to /admin automatically.\n')

    process.exit(0)
  } catch (error) {
    console.error('❌ Error creating admin:', error.message)
    process.exit(1)
  }
}

createAdmin()
