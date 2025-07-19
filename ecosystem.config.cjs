module.exports = {
  apps: [{
    name: "frontend",
    script: "npm",
    args: "start",
    cwd: "/var/www/exhibitors-frontend", 
    env: { NODE_ENV: "production" }
  }]
};
