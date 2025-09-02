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

If you are using a new account, be sure to complete these steps first:
1. https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent
2. https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account


1. Run this command from inside the repo to create a Git bundle, which is basically a "zipped" version of the local code.  This will create a file named `exhibitors-frontend-copy-YYYY-MM-DD.bundle`.
```
git bundle create $(git rev-parse --show-toplevel)/../exhibitors-frontend-copy-$(date +%F).bundle --all
```

2. Create a new GitHub repo through your individual account via the link: https://github.com/new

3. After receiving the Git bundle file, place the bundle where you want the project code to live, and on Terminal (Mac), run `git clone [bundle name]`.

4. Navigate inside the new project directory, and remove the previous Git remote URL which will now be incorrect: `git remote remove origin`
   
5. Add the correct Git remote, which is based on the name of the newly created GitHub repository: `git remote add origin github@github.com/geewey/exhibitors-frontend-copy-[YYYY-MM-DD].git`

6. Push the code into the newly created GitHub repository:
```
git branch -M main
git push -u origin main
```

6. Copy the GitHub repository URL, and import the project into Bolt

7. Vibe code away!
