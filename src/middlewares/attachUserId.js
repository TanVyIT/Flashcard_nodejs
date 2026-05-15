// src/middlewares/attachUserId.js
const { getUserIdByUsername } = require('../services/authServices');

async function attachUserId(req, res, next) {
  try {
    const username = req.session?.username;
    if (!username) return res.redirect('/auth/login');

    const userId = await getUserIdByUsername(username);
    if (!userId) {
      req.session.destroy(() => {});
      return res.redirect('/auth/login');
    }

    req.userId = userId;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = attachUserId;