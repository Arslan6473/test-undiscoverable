//imports
const cors = require("cors");
require("dotenv").config();
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const connection = require("./connection/connection");
const authRoutes = require("./routes/auth/auth");
const profileRoutes = require("./routes/profile/profile");
const newsFeedRoutes = require("./routes/news feed/newsFeed");
const videoRoutes = require("./routes/video/video");
const subscriptionRoutes = require("./routes/subscriptions/subscriptions");
const coachRoutes = require("./routes/coach/coach");
const coachProfileRoutes = require("./routes/coach profile/coachProfile");
const avalabilityPlayers = require("./routes/avalability players/avalabilityPlayers");
const adminroutes = require("./routes/admin/admin");
const testimonialroutes = require("./routes/testimonial/testimonial");
const aboutusroutes = require("./routes/aboutus");
const notifications = require("./routes/notification/notification");
const favouriteplayer = require("./routes/favourite player/favouritePlayer");
const universityRoutes = require("./routes/univeristy/university");
const Search = require("./routes/Search/Search");
const chatRoutes = require("./routes/chat/chat");
const popupEmails = require("./routes/popup emails/popupEmails");
const events = require("./routes/events/events.routes");
const rankings = require("./routes/rankings/rankings");
const AppUrl = require("./utils/base-url");
const programs = require("./routes/programs/program");
const assets = require("./routes/assets/assets");

const setupSocket = require("./sockets/chat");
const http = require("http");
const { populate } = require("./models/news feed/newsFeed");

//middlewares
// app.use(cors())
// Define CORS options
// Log the origin of incoming requests for debugging
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      "https://undiscovered-admin-zysoftec.vercel.app",
      "https://undiscoveredhoops.com/",
      "https://undiscovered-web-zysoftec.vercel.app",
      "https://undiscovered-admin-git-main-rizvi98ahmadgmailcoms-projects.vercel.app/",
      "https://undiscovered-admin-kyqn35fsc-rizvi98ahmadgmailcoms-projects.vercel.app/",
      "https://undiscovered-main-6a10g199i-rizvi98ahmadgmailcoms-projects.vercel.app/",
      "https://undiscovered-main-git-dev-rizvi98ahmadgmailcoms-projects.vercel.app/",
      "http://localhost:5173",
      "https://undiscovered-web-zysoftec.vercel.app/",
      "https://undiscovered-admin-zysoftec-delta.vercel.app/",
      "http://localhost:3000",
      "https://undiscoveredhoops.com",
      "https://www.undiscoveredhoops.com",
      "https://admin.undiscoveredhoops.com",
      "https://www.admin.undiscoveredhoops.com",
    ];
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.error(`CORS Error: Origin ${origin} is not allowed`);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));

// app.use((req, res, next) => {
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
//     res.setHeader('Access-Control-Allow-Credentials', true);
//     next();
// });

// app.use(express.json({
//     verify: (req, res, buffer) => req['rawBody'] = buffer,
//   }));

app.use(
  bodyParser.json({
    limit: "25mb",
    verify: (req, res, buffer) => {
      req.rawBody = buffer;
    },
  })
);

app.use(
  express.urlencoded({
    limit: "25mb",
    extended: true,
  })
);

//routes
app.get("/", (req, res) => {
  return res.status(200).json({
    message: "SUCCESS",
  });
});
app.use(authRoutes);
console.log("Mounting profile routes...");
app.use(profileRoutes);
console.log("Profile routes mounted successfully");
app.use(newsFeedRoutes);
app.use(videoRoutes);
app.use(coachRoutes);
app.use(coachProfileRoutes);
app.use(subscriptionRoutes);
app.use(avalabilityPlayers);
app.use(adminroutes);
app.use(testimonialroutes);
app.use(aboutusroutes);
app.use(notifications);
app.use(favouriteplayer);
app.use(universityRoutes);
app.use(Search);
app.use(chatRoutes);
app.use(popupEmails);
app.use(events);
app.use(rankings);
app.use(programs);
app.use(assets);
//mongodb connection
connection;

const server = http.createServer(app);
setupSocket(server);

// Set server timeout for file uploads (2 minutes for 10MB limit)
server.timeout = 2 * 60 * 1000; // 2 minutes

//server
server.listen(process.env.PORT || 8000, () => {
  console.log(`Listening to port ${process.env.PORT}`);
});
