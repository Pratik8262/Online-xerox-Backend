const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { errorResponse } = require('./utils/response');
const supabase = require('./db');

const app = express();

// Middleware
const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://online-xerox-frontend.vercel.app",
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);

        // ✅ allow Vercel preview domains too
        if (origin.endsWith(".vercel.app")) return callback(null, true);

        if (allowedOrigins.includes(origin)) return callback(null, true);

        return callback(new Error("Not allowed by CORS: " + origin));
    },
    credentials: true
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/shops', require('./routes/shop.routes'));
app.use('/api/pricing', require('./routes/pricing.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/files', require('./routes/file.routes'));
app.use('/api/payments', require('./routes/payment.routes'));

// Base route
app.get('/', (req, res) => {
    res.json({ message: 'ZeroX Backend API is running' });
});

// 404 Handler
app.use((req, res) => {
    errorResponse(res, 'Route not found', 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    errorResponse(res, err.message || 'Internal Server Error', err.statusCode || 500, err);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);

    try {
        const { error } = await supabase
            .from('users')
            .select('count', { count: 'exact', head: true });

        if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
            console.warn('Database connected with warnings:', error.message);
        } else {
            console.log('Database connected successfully');
        }
    } catch (err) {
        console.error('Database connection error:', err);
    }
});

module.exports = app;
