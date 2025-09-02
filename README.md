Exhibitors.ai's frontend code

# Auto-deploy

A push to the "main" branch triggers a new build and deploy at https://staging.exhibitors.ai/. See details in `deploy.sh`.

# Setup

In order to have this repo-auto pull and update, assuming you're on an Ubuntu OS, use this cron configuration:

```
*/5 * * * * cd /var/www/exhibitors-frontend && ./deploy.sh >> /var/log/exhibitors-deploy.log 2>&1
```

# Creating a copy of current repo

We are currently using Bolt to vibe code new features. Here is how to "export" the entire project to a new GitHub repository for an individual GitHub account.

1. Run this command from inside the repo to create a copy.
```
git bundle create $(git rev-parse --show-toplevel)/../exhibitors-frontend-copy-$(date +%F).bundle --all
```
This creates a file named `exhibitors-frontend-copy-YYYY-MM-DD.bundle`.

2. Create a new GitHub repo through your individual account via the link: https://github.com/new

3. Go to the folder that contains the repository bundle above, and run `git clone [bundle name]` 

4. Remove the previous Git remote by running this:
   ```git remote remove origin```
   
5. Add the new Git remote by running this:
```
git remote add origin https://github.com/geewey/exhibitors-frontend-copy-[YYYY-MM-DD].git
git branch -M main
git push -u origin main
```

6. Import into Bolt (rec: use Git repo URL)
