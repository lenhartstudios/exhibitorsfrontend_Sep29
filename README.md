BoltFrontEnd_June25


# Setup

In order to have this repo-auto pull and update, assuming you're on an Ubuntu OS, use this cron configuration:

```
*/5 * * * * cd /var/www/exhibitors-frontend && ./deploy.sh >> /var/log/exhibitors-deploy.log 2>&1
```
