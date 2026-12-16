import mongoose from 'mongoose';

const validateObjectId = (paramName = 'id') => (req, res, next) => {
    if (!mongoose.isObjectIdOrHexString(req.params[paramName])) {
        return res.status(400).json({
            error: `Invalid ${paramName}`
        });
    }

    next();
};

export default validateObjectId;
