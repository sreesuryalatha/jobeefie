export default {
  apps: [
    {
      name: 'jobeefie-api',
      script: './backend/server.js',
      instances: 1, // Single instance for development
      exec_mode: 'fork', // Fork mode for development
      watch: false, // Disable in production
      max_memory_restart: '1G', // Restart if memory exceeds 1GB
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 5000,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      // Auto restart configuration
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      // Advanced settings for high traffic
      listen_timeout: 10000,
      kill_timeout: 5000,
      // Performance monitoring
      vizion: true,
      post_update: ['npm install'],
      // Instance management
      increment_var: 'PORT',
      // Clustering settings for 50k+ users
      instance_var: 'INSTANCE_ID',
      // Resource limits
      node_args: '--max-old-space-size=4096', // 4GB heap size
      // Performance & Stability (optimized for 10k+ users)
      min_uptime: "10s",                  // Min uptime before considered online
      max_restarts: 10,                   // Max restart attempts
      autorestart: true,                  // Auto restart on crash
      watch: false,                       // Disable in production (use CI/CD)
      ignore_watch: ["node_modules", "logs", "upload_private"],
      
      // Graceful shutdown for zero-downtime deploys
      kill_timeout: 5000,                 // Time before force kill (5s)
      wait_ready: true,                   // Wait for app to signal ready
      listen_timeout: 10000,              // Max time to wait for listen (10s)
      shutdown_with_message: true,
      
      // Logging
      error_file: "./logs/pm2-error.log",
      out_file: "./logs/pm2-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      
      // Advanced features
      instance_var: "INSTANCE_ID",        // Inject instance ID as env var
      increment_var: "PORT",              // Increment PORT for each instance
      
      // Monitoring
      monitoring: false                    // Enable with keymetrics.io
    },
    {
      name: 'jobeefie-worker',
      script: './backend/workers/aiWorker.js',
      instances: 2, // 2 dedicated AI workers
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '2G',
      env: {
        NODE_ENV: 'production',
      },
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      error_file: './logs/worker-error.log',
      out_file: './logs/worker-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true
    }
  ],

  deploy: {
    production: {
      user: 'deploy',
      host: 'your-server-ip',
      ref: 'origin/main',
      repo: 'your-git-repo',
      path: '/var/www/jobeefie',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production'
    }
  }
};
