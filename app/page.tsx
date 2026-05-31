'use client'

import { useState } from 'react'
import { supabase } from '../utils/supabase'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSignUp = async () => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })
      if (error) throw error
      alert('Check your email for the confirmation link!')
    } catch (error) {
      alert(error.message)
    }
  }

  const handleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
    } catch (error) {
      alert(error.message)
    }
  }

  return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="w-full max-w-sm p-8 space-y-4 bg-white rounded-lg shadow-md">
          <h1 className="text-2xl font-bold text-center text-gray-700">FinDoc AI</h1>
          <input
              className="w-full p-2 border border-gray-300 rounded-md"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
          />
          <input
              className="w-full p-2 border border-gray-300 rounded-md"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex space-x-4">
            <button
                className="w-1/2 p-2 text-white bg-blue-500 rounded-md hover:bg-blue-600"
                onClick={handleSignUp}
            >
              Sign Up
            </button>
            <button
                className="w-1/2 p-2 text-white bg-green-500 rounded-md hover:bg-green-600"
                onClick={handleSignIn}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
  )
}
