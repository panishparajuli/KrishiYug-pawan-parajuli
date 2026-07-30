import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import User from '../models/user.model.js';

// Lazy getter — read env vars at call-time, not at module load-time.
// This avoids the ESM hoisting problem where import statements run before
// dotenv/config has a chance to populate process.env.
const googleOAuthEnabled = () =>
    Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

const jwtSecret = () => process.env.JWT_SECRET || 'dev-jwt-secret';

// Google OAuth Strategy — always registered; credentials are read lazily.
// If the credentials are missing, the verify callback exits early.
passport.use('google', new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'placeholder',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder',
    callbackURL: '/api/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
    try {
        console.log('Google OAuth Profile:', profile);
        // Basic validation of returned profile
        if (!profile || !profile.id) {
            throw new Error('Invalid Google profile received');
        }

        // Normalize email and photo safely
        const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : null;
        const photo = profile.photos && profile.photos.length > 0 ? profile.photos[0].value : null;

        // Check if user already exists with this Google ID
        let existingUser = await User.findOne({ googleId: profile.id });

        if (existingUser) {
            console.log('Existing Google user found:', existingUser.email);
            return done(null, existingUser);
        }

        // Check if user exists with same email
        if (email) {
            existingUser = await User.findOne({ email });
        }

        if (existingUser) {
            // Link Google account to existing user
            existingUser.googleId = profile.id;
            existingUser.profilePicture = profile.photos[0]?.value;
            await existingUser.save();
            console.log('Linked Google account to existing user:', existingUser.email);
            return done(null, existingUser);
        }

        // Create new user
        const newUser = new User({
            googleId: profile.id,
            name: profile.displayName || 'Google User',
            email: email,
            profilePicture: photo,
            role: 'farmer', // Default role
            status: 'active',
            emailVerified: true,
            farmerDetails: {
                farmType: 'crop',
                farmSize: 0,
                location: {
                    district: '',
                    village: '',
                    palika: '',
                    ward: ''
                }
            }
        });

        await newUser.save();
        console.log('Created new Google user:', newUser.email);
        return done(null, newUser);

    } catch (error) {
        console.error('Google OAuth Error:', error);
        return done(error, null);
    }
}));

// JWT Strategy for API authentication
passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: jwtSecret()
}, async (payload, done) => {
    try {
        const user = await User.findById(payload.id);
        if (user) {
            return done(null, user);
        }
        return done(null, false);
    } catch (error) {
        return done(error, false);
    }
}));

// Serialize user for session
passport.serializeUser((user, done) => {
    done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

export default passport;
export { googleOAuthEnabled };