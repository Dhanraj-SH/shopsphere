const errorMiddleware = (err, _req, res, _next) => {
    let status = err.statusCode || err.status;
    let message = err.message;

    if (err.name === 'ValidationError' || err.name === 'CastError') {
        status = 400;
    } else if (err.code === 11000) {
        status = 409;
        message = 'A record with that value already exists';
    }

    if (!Number.isInteger(status) || status < 400 || status > 599) {
        status = 500;
    }

    if (status >= 500) {
        message = 'Internal server error';
    } else if (typeof message !== 'string' || message.length === 0) {
        message = 'Request failed';
    }

    res.status(status).json({ error: message });
};

export default errorMiddleware;
