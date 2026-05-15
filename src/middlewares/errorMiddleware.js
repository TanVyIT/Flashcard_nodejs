// Middleware xử lý 404 - Not Found
function notFound(req, res, next) {
    const error = new Error(`Không tìm thấy - ${req.originalUrl}`);
    res.status(404);
    next(error);
}

// Middleware xử lý lỗi chung
function errorHandler(err, req, res, next) {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    const message = err.message || 'Có lỗi xảy ra';
    
    res.status(statusCode);
    res.render('error', {
        statusCode: statusCode,
        message: message,
    });
}

module.exports = {
    notFound,
    errorHandler,
};
