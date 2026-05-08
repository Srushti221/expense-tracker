const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("./models/User");
const Expense = require("./models/Expense");

dotenv.config();

const app = express();

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));


/* LOGIN PAGE */

app.get("/", (req, res) => {
    res.render("login");
});


/* REGISTER PAGE */

app.get("/register", (req, res) => {
    res.render("register");
});


/* REGISTER USER */

app.post("/register", async (req, res) => {

    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
        username,
        email,
        password: hashedPassword
    });

    await user.save();

    res.redirect("/");
});


/* LOGIN USER */

app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.send("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.send("Incorrect Password");
    }

    req.session.user = user;

    res.redirect("/dashboard");
});


/* DASHBOARD */

app.get("/dashboard", async (req, res) => {

    if (!req.session.user) {
        return res.redirect("/");
    }

    const expenses = await Expense.find();

    let total = 0;

    expenses.forEach(exp => {
        total += exp.amount;
    });

    res.render("dashboard", {
        expenses,
        total
    });

});


/* ADD EXPENSE */

app.post("/add-expense", async (req, res) => {

    const { title, amount, category } = req.body;

    await Expense.create({
        title,
        amount,
        category
    });

    res.redirect("/dashboard");
});


/* LOGOUT */

app.get("/logout", (req, res) => {

    req.session.destroy();

    res.redirect("/");

});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});