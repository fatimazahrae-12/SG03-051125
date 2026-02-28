const {authenticateToken} = require('./authenticateToken.js');
const {authorizeRole} = require('./authorizeRole.js');

module.exports = {
    authenticateToken,
    authorizeRole
}