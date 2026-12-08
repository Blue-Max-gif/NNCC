# NNCC: one-page site with admin (Node.js + MongoDB Atlas)

## 1. Create the database
1. Sign up at https://www.mongodb.com/atlas and create a free cluster.
2. Under **Database Access**, add a database user and password.
3. Under **Network Access**, add the IP address of the computer or host running this site.
4. Click **Connect > Drivers** and copy the connection string.

## 2. Configure
Copy `.env.example` to a new file named `.env`, then set:
- `MONGODB_URI`: your connection string, with the real password and `/nncc` before the `?`.
  Characters such as @ : / # in the password must be URL-encoded (or use letters and numbers only).
- `ADMIN_PASSWORD`: your own admin password, at least 8 characters.

- `ADMIN_USERNAME`: the name you will log in with.

**Logo:** save your logo as `public/nncc.jpg` (exactly that name, lower case). It appears on both
pages and on both PDF files. A square image works best.

## 3. Run (Node.js 18+)
    npm install
    npm start

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin

The database collections are created automatically.

## What it does
- The public page shows the number of members only, and the joining form.
- Each new member gets an ID (NNCC-0001, NNCC-0002 ...) and can download a colour membership form
  for 1 hour. After that, the admin can download it with the **Form** link.
- The admin can search, edit and delete members, and download the colour member list.
  Deleted IDs are not reused.

## Files
    server.js           starts the app and connects to Atlas
    models/Member.js    database fields and checks
    routes/members.js   registration
    routes/admin.js     login, member list, PDF
    routes/limit.js     spam and password-guessing limit
    routes/errors.js    friendly error messages
    pdf/                membership form, member list and PDF colours
    public/             landing page, admin page, scripts, styles

## Going online
Add the same settings as environment variables on your host (do not upload `.env`).
Set `TRUST_PROXY=1` if the host puts a proxy in front (for example Render), and use HTTPS.
The member list holds personal data, so share the PDF only with those who need it.
