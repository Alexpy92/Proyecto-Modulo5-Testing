const express = require('express');
const app = express();
const User = require('./user');

app.use(express.json());

app.get('/api/hello', (req, res) => {
    res.status(200).json({ message: 'Hello World!' });
});

app.post('/api/echo', (req, res) => {
    const { message } = req.body;
    res.status(200).json({ echo: message });
});

app.post('/api/users', async (req, res) => {
    const { name, email } = req.body;
    try {
        const user = new User({ name, email });
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/greeting', (req, res) => {
    res.status(200).send('Greeting');
});

module.exports = app;