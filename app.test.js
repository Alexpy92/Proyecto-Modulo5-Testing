const request = require('supertest');
const app = require('./app');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('./user');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
}, 60000);

afterEach(async () => {
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe('GET /api/hello', () => {
    it('response with Hello World', async () => {
        const res = await request(app).get('/api/hello');
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe('Hello World!');
    });
});

describe('POST /api/echo', () => {
    it('responds with the echoed message', async () => {
        const message = 'Test message';
        const response = await request(app).post('/api/echo').send({ message });
        expect(response.statusCode).toBe(200);
        expect(response.body.echo).toBe(message);
    });
});

describe('POST /api/users', () => {
    it('creates a new user', async () => {
        const newUser = { name: 'John Doe', email: 'john.doe@example.com' };
        const response = await request(app).post('/api/users').send(newUser);
        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe(newUser.name);
        expect(response.body.email).toBe(newUser.email);
    });
});

describe('GET /api/users', () => {
    it('fetches all users', async () => {
        await User.create({ name: 'Alice', email: 'alice@example.com' });
        const response = await request(app).get('/api/users');
        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(1);
    });
});

describe('User API Functional Test', () => {
    it('should create and fetch a user', async () => {
        const userData = { name: 'Juan', email: 'juan@example.com' };
        const createResponse = await request(app).post('/api/users').send(userData);
        expect(createResponse.statusCode).toBe(201);

        const fetchResponse = await request(app).get('/api/users');
        expect(fetchResponse.statusCode).toBe(200);
        expect(fetchResponse.body.length).toBe(1);
        expect(fetchResponse.body[0].name).toBe(userData.name);
        expect(fetchResponse.body[0].email).toBe(userData.email);
    });
});

describe('TDD for greeting endpoint', () => {
    it('should return a greeting message', async () => {
        const response = await request(app).get('/api/greeting');
        expect(response.statusCode).toBe(200);
        expect(response.text).toBe('Greeting');
    });
});