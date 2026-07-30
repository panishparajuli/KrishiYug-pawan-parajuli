import express from 'express';
import passport, { googleOAuthEnabled } from '../config/passport.js';
import jwt from 'jsonwebtoken';
import ApiResponse from '../utils/ApiResponse.js';

const router = express.Router();
const jwtSecret = process.env.JWT_SECRET || 'dev-jwt-secret';

// Google OAuth login route
router.get('/google', (req, res, next) => {
    if (!googleOAuthEnabled()) {
        return res.status(503).json(new ApiResponse(503, null, 'Google login is not configured on the server'));
    }

    // Store the role in session for later use
    const { role } = req.query;
    if (role) {
        req.session.pendingRole = role;
    }
    
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })(req, res, next);
});

// Google OAuth callback route
router.get('/google/callback', 
    (req, res, next) => {
        if (!googleOAuthEnabled()) {
            return res.redirect(`${process.env.FRONTEND_URL}/auth/login?error=google_login_not_configured`);
        }

        next();
    },
    passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/auth/login?error=google_auth_failed` }),
    async (req, res) => {
        try {
            const user = req.user;
            
            // If there's a pending role change, update the user
            if (req.session.pendingRole && req.session.pendingRole !== user.role) {
                user.role = req.session.pendingRole;
                
                // Set up role-specific defaults
                if (req.session.pendingRole === 'insurance_company') {
                    user.companyName = user.companyName || 'Insurance Company';
                } else if (req.session.pendingRole === 'farmer' && !user.farmerDetails) {
                    user.farmerDetails = {
                        farmType: 'crop',
                        farmSize: 0,
                        location: {
                            district: '',
                            village: '',
                            palika: '',
                            ward: ''
                        }
                    };
                }
                
                await user.save();
            }
            
            // Generate JWT token
            const token = jwt.sign(
                {
                    id: user._id,
                    role: user.role,
                    email: user.email,
                    name: user.name
                },
                jwtSecret,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );
            
            // Clear pending role from session
            delete req.session.pendingRole;
            
            // Redirect to frontend with token and user data
            const redirectUrl = `${process.env.FRONTEND_URL}/auth/google/success?token=${token}&user=${encodeURIComponent(JSON.stringify({
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture
            }))}`;
            
            res.redirect(redirectUrl);
            
        } catch (error) {
            console.error('Google OAuth callback error:', error);
            // In development, return JSON for easier debugging
            if (process.env.NODE_ENV === 'development') {
                return res.status(500).json({ success: false, message: 'Google OAuth callback failed', error: error.message, stack: error.stack });
            }
            res.redirect(`${process.env.FRONTEND_URL}/auth/login?error=auth_callback_failed`);
        }
    }
);

// Route to get Google OAuth URL for specific role
router.get('/google/url/:role', (req, res) => {
    try {
        if (!googleOAuthEnabled()) {
            return res.status(503).json(new ApiResponse(503, null, 'Google login is not configured on the server'));
        }

        const { role } = req.params;
        
        if (!['farmer', 'insurance_company'].includes(role)) {
            return res.status(400).json(new ApiResponse(400, null, 'Invalid role specified'));
        }
        
        const googleAuthUrl = `${req.protocol}://${req.get('host')}/api/auth/google?role=${role}`;
        
        res.status(200).json(new ApiResponse(200, { 
            authUrl: googleAuthUrl,
            role: role 
        }, 'Google OAuth URL generated successfully'));
        
    } catch (error) {
        console.error('Google OAuth URL generation error:', error);
        res.status(500).json(new ApiResponse(500, null, 'Failed to generate Google OAuth URL'));
    }
});

// Route to check whether Google OAuth is configured
router.get('/google/config', (req, res) => {
    const enabled = googleOAuthEnabled();
    return res.status(200).json(new ApiResponse(200, {
        enabled: enabled,
        roles: enabled ? ['farmer', 'insurance_company'] : []
    }, 'Google OAuth configuration retrieved successfully'));
});

export default router;