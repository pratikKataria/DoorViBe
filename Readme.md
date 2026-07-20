# PM2 Essential Commands Guide

PM2 is a production process manager for Node.js applications with a built-in load balancer.

## 1. Process Management
* `pm2 start <script_name>` : Start, daemonize, and auto-restart an application.
* `pm2 start <script_name> --name <app_name>` : Start an application and give it a custom name.
* `pm2 stop <app_name|id>` : Stop a specific process.
* `pm2 restart <app_name|id>` : Restart a specific process.
* `pm2 delete <app_name|id>` : Stop and remove a process from the PM2 list.
* `pm2 reload <app_name|id>` : Zero-downtime restart (useful for web servers).

## 2. Monitoring & Status
* `pm2 list` (or `pm2 ls`): List all processes managed by PM2.
* `pm2 monit` : Monitor CPU and memory usage of all processes in real-time.
* `pm2 show <app_name|id>` : Show detailed metadata about a specific process.

## 3. Logs
* `pm2 logs` : Stream logs for all processes.
* `pm2 logs <app_name|id>` : Stream logs for a specific process.
* `pm2 flush` : Clear all log files.

## 4. Startup & Persistence
* `pm2 save` : Save the current process list to dump file (important for auto-start).
* `pm2 startup` : Generate and execute the command to configure PM2 to boot at system startup.
* `pm2 unstartup` : Disable the startup script.

## 5. Ecosystem & Configuration
* `pm2 init` : Generate an `ecosystem.config.js` file for advanced configuration.
* `pm2 start ecosystem.config.js` : Start all applications defined in the config file.

## 6. Maintenance
* `pm2 update` : Update the PM2 memory and refresh the process list (run after updating the PM2 package).
* `pm2 kill` : Kill the PM2 daemon.