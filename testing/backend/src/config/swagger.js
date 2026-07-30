import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'KrishiYug API',
            version: '1.0.0',
            description: 'AI-Powered Agricultural Insurance Platform — KrishiYug REST API',
            contact: {
                name: 'KrishiYug Team',
            },
        },
        servers: [
            { url: 'http://localhost:3000', description: 'Development Server' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter JWT token obtained from /api/auth/login',
                },
            },
        },
        security: [{ bearerAuth: [] }],
        tags: [
            { name: 'Auth', description: 'Authentication — Register, Login, Logout' },
            { name: 'Google OAuth', description: 'Google OAuth2 Login Flow' },
            { name: 'Farmer', description: 'Farmer Profile & Dashboard' },
            { name: 'Policies', description: 'Insurance Policy CRUD & Purchase' },
            { name: 'Claims', description: 'Claim Submission & Review' },
            { name: 'Insurance', description: 'Insurance Company Dashboard' },
            { name: 'Admin', description: 'Admin — Users, Claims, Policies' },
            { name: 'Notifications', description: 'User Notifications' },
            { name: 'Location', description: 'Reverse Geocoding' },
            { name: 'AI', description: 'AI Chat Assistant' },
            { name: 'Profile', description: 'User Profile Management' },
        ],
    },
    apis: ['./src/swagger/*.yaml'],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
