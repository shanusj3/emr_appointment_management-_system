"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpecHandler = exports.openApiSpec = void 0;
exports.openApiSpec = {
    openapi: '3.0.0',
    info: {
        title: 'Express.js Enterprise Backend API',
        version: '1.0.0',
        description: 'Modular RESTful Express backend featuring Controller-Service-Repository architecture, JWT Authentication, Multer file uploads, Zod validation schemas, and database persistence.',
        contact: {
            name: 'API Support Team',
            email: 'api-support@example.com',
        },
    },
    servers: [
        {
            url: '/api/v1',
            description: 'API v1 Base Endpoint',
        },
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },
    },
    security: [
        {
            BearerAuth: [],
        },
    ],
    paths: {
        '/auth/register': {
            post: {
                summary: 'Register new account',
                tags: ['Auth'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password', 'name'],
                                properties: {
                                    email: { type: 'string', example: 'newuser@example.com' },
                                    password: { type: 'string', example: 'User123!' },
                                    name: { type: 'string', example: 'Alex Mercer' },
                                    role: { type: 'string', enum: ['admin', 'manager', 'user'], default: 'user' },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: 'User created & JWT tokens returned' } },
            },
        },
        '/auth/login': {
            post: {
                summary: 'Authenticate user & issue tokens',
                tags: ['Auth'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', example: 'admin@system.com' },
                                    password: { type: 'string', example: 'Admin123!' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Login successful with JWT access and refresh tokens' } },
            },
        },
        '/auth/me': {
            get: {
                summary: 'Get authenticated user profile',
                tags: ['Auth'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Current user information' } },
            },
        },
        '/users': {
            get: {
                summary: 'List users with search & pagination',
                tags: ['Users'],
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
                    { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
                    { name: 'search', in: 'query', schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'Paginated user list' } },
            },
        },
        '/tickets': {
            get: {
                summary: 'List support tickets',
                tags: ['Tickets'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Paginated ticket list' } },
            },
            post: {
                summary: 'Create ticket',
                tags: ['Tickets'],
                security: [{ BearerAuth: [] }],
                responses: { 201: { description: 'Ticket created' } },
            },
        },
        '/shops': {
            get: {
                summary: 'List shop outlets',
                tags: ['Shops'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Shop list' } },
            },
        },
        '/customers': {
            get: {
                summary: 'List CRM customer accounts',
                tags: ['Customers'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Customer list' } },
            },
        },
        '/assets': {
            get: {
                summary: 'List digital and physical assets',
                tags: ['Assets'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Asset inventory list' } },
            },
        },
    },
};
const swaggerSpecHandler = (_req, res) => {
    res.json(exports.openApiSpec);
};
exports.swaggerSpecHandler = swaggerSpecHandler;
