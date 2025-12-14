import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query, queryOne } from './db';

const SALT_ROUNDS = 10;

// Get JWT secret from environment
function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is not defined');
    }
    return secret;
}

// User type definition
export interface User {
    id: number;
    email: string;
    password_hash: string;
    created_at: Date;
}

// JWT payload type
export interface JwtPayload {
    userId: number;
    email: string;
}

// Hash a password
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
}

// Verify a password against a hash
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

// Generate a JWT token
export function generateToken(user: { id: number; email: string }): string {
    const payload: JwtPayload = {
        userId: user.id,
        email: user.email,
    };
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

// Verify a JWT token and return the payload
export function verifyToken(token: string): JwtPayload | null {
    try {
        const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
        return decoded;
    } catch {
        return null;
    }
}

// Extract token from Authorization header
export function extractToken(authHeader: string | null): string | null {
    if (!authHeader) return null;
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
    return parts[1];
}

// Get user from token
export async function getUserFromToken(token: string): Promise<User | null> {
    const payload = verifyToken(token);
    if (!payload) return null;

    return queryOne<User>(
        'SELECT id, email, password_hash, created_at FROM users WHERE id = $1',
        [payload.userId]
    );
}

// Create a new user
export async function createUser(email: string, password: string): Promise<User> {
    const passwordHash = await hashPassword(password);
    const users = await query<User>(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, password_hash, created_at',
        [email, passwordHash]
    );
    return users[0];
}

// Find user by email
export async function findUserByEmail(email: string): Promise<User | null> {
    return queryOne<User>(
        'SELECT id, email, password_hash, created_at FROM users WHERE email = $1',
        [email]
    );
}
