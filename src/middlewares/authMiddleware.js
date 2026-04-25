const jwt = require('jsonwebtoken');


const requireAuth = (req, res, next) => {
    const token = req.cookies.token; 
    
    if (!token) {
        return res.redirect('/welcome'); 
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; 
        next(); 
    } catch (error) {
        return res.redirect('/welcome'); 
    }
};


module.exports = {
    requireAuth
};