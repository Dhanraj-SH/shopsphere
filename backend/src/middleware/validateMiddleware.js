const validateMiddleware = (schema, source = 'body') => (req, res, next) => {
    const parsed = schema.safeParse(req[source]);

    if (!parsed.success) {
        return res.status(400).json({
            error: 'Invalid request data',
            details: parsed.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message
            }))
        });
    }

    req[source === 'query' ? 'validatedQuery' : 'validatedBody'] = parsed.data;
    next();
};

export default validateMiddleware;
