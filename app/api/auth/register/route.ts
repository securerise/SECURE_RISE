import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import clientPromise from '@/lib/mongodb';
import { User, createDefaultUser } from '@/lib/models/User';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { username, email, password, confirmPassword, ref } = await request.json();

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Connect to database
    const client = await clientPromise;
    const db = client.db('secure-rise');
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 400 }
        );
      }
      if (existingUser.username === username) {
        return NextResponse.json(
          { error: 'Username already taken' },
          { status: 400 }
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const userData = createDefaultUser({
      username,
      email,
      password: hashedPassword
    });

    const result = await usersCollection.insertOne({
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Attribute referral (ref body param, falling back to referral_code cookie)
    try {
      const { attributeReferral } = await import('@/lib/referral-helpers');
      const refCode = ref || request.cookies.get('referral_code')?.value;
      await attributeReferral(db, result.insertedId, refCode, { username, email });
    } catch (referralError) {
      console.error('Referral attribution error:', referralError);
      // Don't fail registration if referral tracking fails
    }

    // Send welcome email
    try {
      await sendWelcomeEmail(email, username);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Continue with registration even if email fails
    }

    // Create JWT token for automatic login
    const token = jwt.sign(
      { 
        userId: result.insertedId.toString(),
        email: userData.email,
        role: userData.role
      },
      process.env.NEXTAUTH_SECRET!,
      { expiresIn: '7d' }
    );

    // Return success response (without password)
    const { password: _, ...userResponse } = userData;
    
    // Create response with token
    const response = NextResponse.json({
      success: true,
      message: 'Account created successfully! Welcome email sent.',
      user: {
        ...userResponse,
        _id: result.insertedId,
      },
      token
    });

    // Set HTTP-only cookie for better security
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
