# DoorViBe

## Running with PM2

Install the project dependencies, then start the production server under PM2:

```sh
npm install
npm run pm2:start
```

Set `FIREBASE_SERVICE_ACCOUNT` in the process environment or in a `.env` file
before starting. PM2 runs `server.js` as the `doorvibe` process with
`NODE_ENV=production`.

```sh
npm run pm2:restart
npm run pm2:stop
npm run pm2:delete
npm run pm2:logs
```

To restore the process list after a reboot, save it and configure PM2 startup for
the current operating system:

```sh
npx pm2 save
npx pm2 startup
```

Run the command printed by `pm2 startup` to finish enabling startup on boot.
For local development, use `npm run dev`; `npm start` continues to run the
server directly without PM2.