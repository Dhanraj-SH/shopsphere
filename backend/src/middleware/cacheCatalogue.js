const cacheCatalogue = (_req, res, next) => {
    res.set('Cache-Control', 'public, max-age=60');
    next();
};

export default cacheCatalogue;
