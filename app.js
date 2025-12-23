const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const seedDB = require('./seed')
const ejsMate = require('ejs-mate')
const methodOverride = require('method-override')
const flash = require('connect-flash')
const session = require('express-session')
const passport = require('passport')
const LocalStrategy = require("passport-local");
const User = require('./models/User')
const Product = require('./models/Product')

const productRoutes = require("./routes/product");
const reviewRoutes = require("./routes/review");
const authRoutes = require("./routes/auth");
const cartRoutes = require("./routes/cart");
const checkoutRoutes = require("./routes/checkout");

mongoose
.connect("mongodb://127.0.0.1:27017/EcomShop")
.then(() => {
    console.log("connected to DB successfully");
})
.catch((err) => {
    console.log("Error while connecting DB");
    console.log(err);
});



let configSession = {
  secret: "keyboard cat",
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000
  },
};


app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'))
app.use(flash())
app.use(session(configSession));

// session cart helpers
app.use((req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = {
      items: {},
      totalQty: 0,
      totalPrice: 0,
    };
  }
  res.locals.cartCount = req.session.cart.totalQty || 0;
  next();
});
 
// passport ke liye
app.use(passport.initialize())
app.use(passport.session())
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.success = req.flash('success')
  res.locals.error = req.flash('error')
  next()
})

// landing page
app.get("/", async (req, res) => {
  try {
    const products = await Product.find({}).sort({ _id: -1 }).limit(6);
    const productsCount = await Product.countDocuments({});
    res.render("home.ejs", { products, productsCount });
  } catch (e) {
    res.render("home.ejs", { products: [], productsCount: 0 });
  }
});

// Passport
passport.use(new LocalStrategy(User.authenticate()));



// seeding database
// seedDB()

// products routes
app.use(productRoutes);
app.use(reviewRoutes);
app.use(authRoutes);
app.use(cartRoutes);
app.use(checkoutRoutes);



app.listen(8000, () => {
  console.log("connect to port 8000 successfully");
});
