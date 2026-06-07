const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/royalhotel")
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log(err);
});

const BookingSchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    city: String,
    parking: String,
    vehicleType: String,
    checkIn: String,
    checkOut: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Booking = mongoose.model("Booking", BookingSchema);
app.get("/", (req, res) => {
    res.send("MY NEW SERVER");
});

app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKING");
});

app.post("/booking", async (req, res) => {
    console.log("BOOKING RECEIVED");
console.log(req.body);
    try {

        const booking = new Booking(req.body);

        await booking.save();

        res.json({
            success: true,
            message: "Booking Saved"
        });

    } catch (error) {

        res.status(500).json({
            success: false
        });

    }
});

app.get("/bookings", async (req, res) => {

    const bookings = await Booking.find();

    res.json(bookings);

});

app.get("/", (req, res) => {
    res.send("MY NEW SERVER");
});
app.get("/stats", async (req, res) => {

    const totalBookings =
    await Booking.countDocuments();

    const parkingBookings =
    await Booking.countDocuments({
        parking: "yes"
    });

    const evBookings =
    await Booking.countDocuments({
        vehicleType: "ev"
    });

    res.json({
        totalBookings,
        parkingBookings,
        evBookings
    });

});

app.listen(5000, () => {
    console.log("Server Running On Port 5000");
});