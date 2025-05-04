/**
 * Configuration for CORS (Cross-Origin Resource Sharing)
 */
const corsOptions = {
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps, curl, etc)
      if (!origin) return callback(null, true);
      
      // Add your frontend domains to this array
      const allowedOrigins = [
        'http://localhost:3000',      // Local frontend development
        'http://localhost:5173',      // Vite default
        'https://www.sinharajageodome.com', 
        'https://sinharajageodome.com/admin', 
        'https://www.sinharajageodome.com/admin',   
        'https:/server.sinharajageodome.com',
        'https://admin.sinharajageodome.com/'// Production frontend
        // Add any other domains that need access to your API
      ];
      
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,  // Allow cookies to be sent with requests
    exposedHeaders: ['Content-Length', 'X-Total-Count'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204
  };
  
  export default corsOptions;