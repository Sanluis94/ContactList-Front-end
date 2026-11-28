module.exports = {
  '/api': {
    target: process.env.CONTACTLIST_API_TARGET || 'http://localhost:8080',
    changeOrigin: true
  }
};
