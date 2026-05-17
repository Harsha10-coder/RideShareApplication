const express = require("express");
const cors = require("cors");
const db = require("./db");

const multer = require("multer");
const path = require("path");

const app = express();

app.use("/uploads",
express.static("uploads"));
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Ride Share Backend Running 🚀");
});


// ================= LICENSE UPLOAD =================

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "uploads/");

    },

    filename: function (req, file, cb) {

        cb(null, Date.now() + path.extname(file.originalname));

    }

});

const upload = multer({
    storage: storage
});


// ================= REGISTER =================

app.post("/register", (req, res) => {

    const { name, email, password, role } = req.body;

    let sql = "";

    if(role === "captain"){

        sql = `
        INSERT INTO captains(name,email,password,role)
        VALUES(?,?,?,?)
        `;

    }else{

        sql = `
        INSERT INTO users(name,email,password,role)
        VALUES(?,?,?,?)
        `;

    }

    db.query(sql, [name, email, password, role], (err, result) => {

        if (err) {

            console.log(err);

            return res.json({
                success:false,
                message:"Registration Failed"
            });

        }

        res.json({
            success:true,
            message:"Registered Successfully ✅"
        });

    });

});


// ================= LOGIN =================

app.post("/login", (req, res) => {

    const { name, password, role } = req.body;

    let table = "";

    if(role === "captain"){

        table = "captains";

    }else{

        table = "users";

    }

    const sql = `
    SELECT * FROM ${table}
    WHERE name=? AND password=?
    `;

    db.query(sql, [name, password], (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success:false,
                message:"Database Error"
            });

        }

        if(result.length > 0){

            res.json({
                success:true,
                message:"Login Successful ✅",
                role:role,
                user:result[0]
            });

        }else{

            res.json({
                success:false,
                message:"Invalid Credentials"
            });

        }

    });

});


// ================= BOOK RIDE =================

app.post("/bookride", (req, res) => {

    const {
        username,
        vehicle,
        pickup,
        drop,
        fare,
        time
    } = req.body;

    const sql = `
    INSERT INTO rides
    (username, vehicle, pickup, drop_location, fare, ride_time)
    VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [username, vehicle, pickup, drop, fare, time],

        (err, result) => {

            if(err){

                console.log(err);

                return res.json({
                    success:false,
                    message:"Ride booking failed"
                });

            }

            res.json({
                success:true,
                message:"Ride booked successfully"
            });

        }
    );

});


// ================= USER RIDES =================

app.get("/rides/:username", (req, res) => {

    const username = req.params.username;

    const sql = `
    SELECT * FROM rides
    WHERE username=?
    ORDER BY id DESC
    LIMIT 10
    `;

    db.query(sql, [username], (err, result) => {

        if(err){

            console.log(err);
            return res.json([]);

        }

        res.json(result);

    });

});


// ================= DRIVER PROFILE =================

app.get("/driverProfile/:name", (req, res) => {

    const name = req.params.name;

    const sql = `
    SELECT * FROM captains
    WHERE name=?
    `;

    db.query(sql, [name], (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success:false
            });

        }

        res.json({
            success:true,
            driver:result[0]
        });

    });

});


// ================= DRIVER HISTORY =================

app.get("/driverHistory", (req, res) => {

    const sql = `
    SELECT * FROM rides
    ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {

        if(err){

            console.log(err);
            return res.json([]);

        }

        res.json(result);

    });

});


// ================= ACTIVE RIDE =================

app.get("/activeRide", (req, res) => {

    const sql = `
    SELECT * FROM rides
    ORDER BY id DESC
    LIMIT 1
    `;

    db.query(sql, (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success:false
            });

        }

        res.json({
            success:true,
            ride:result[0]
        });

    });

});


// ================= DRIVER DASHBOARD =================

app.get("/driverDashboard", (req, res) => {

    const sql = `
    SELECT COUNT(*) AS totalRides,
    SUM(fare) AS earnings
    FROM rides
    `;

    db.query(sql, (err, result) => {

        if(err){

            console.log(err);

            return res.json({
                success:false
            });

        }

        res.json({
            success:true,
            stats:result[0]
        });

    });

});


// ================= DRIVER DATA =================

app.get("/driverdata/:name", (req, res) => {

const name = req.params.name;

const sql = `
SELECT 
COUNT(*) AS totalRides,
COALESCE(SUM(fare),0) AS earnings
FROM rides
WHERE username = ?
`;

db.query(sql,[name],(err,result)=>{

if(err){

return res.status(500).json({
success:false
});

}

res.json({
success:true,
data:result[0]
});

});

});


// ================= RIDE STATUS =================

app.get("/rideStatus/:username",(req,res)=>{

const username = req.params.username;

const sql =
`
SELECT * FROM rides
WHERE username=?
ORDER BY id DESC
LIMIT 1
`;

db.query(sql,[username],(err,result)=>{

if(err){

return res.status(500).json({
success:false
});

}

if(result.length > 0){

res.json({
success:true,
ride:result[0]
});

}else{

res.json({
success:false
});

}

});

});


// ================= ADMIN STATS =================

app.get("/admin/stats", async (req,res)=>{

try{

const [users] =
await db.promise().query(
"SELECT COUNT(*) AS totalUsers FROM users"
);

const [drivers] =
await db.promise().query(
"SELECT COUNT(*) AS totalDrivers FROM captains"
);

const [rides] =
await db.promise().query(
"SELECT COUNT(*) AS totalRides FROM rides"
);

const [earnings] =
await db.promise().query(
"SELECT SUM(fare) AS totalEarnings FROM rides"
);

res.json({

totalUsers:
users[0].totalUsers,

totalDrivers:
drivers[0].totalDrivers,

totalRides:
rides[0].totalRides,

totalEarnings:
earnings[0].totalEarnings || 0

});

}catch(error){

console.log(error);

res.status(500).json({
error:"Server Error"
});

}

});


// ================= LICENSE UPLOAD =================

app.post(
    "/upload-license",
    upload.single("license"),

    (req, res) => {

        const {
            driver_name,
            license_number
        } = req.body;

        const file_name = req.file.filename;

        const sql = `
        INSERT INTO driver_licenses
        (driver_name, license_number, file_name)
        VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [driver_name, license_number, file_name],

            (err, result) => {

                if(err){

                    console.log(err);

                    return res.json({
                        success:false,
                        message:"Upload Failed"
                    });

                }

                res.json({
                    success:true,
                    message:"License Uploaded Successfully ✅"
                });

            }
        );

});


// ================= VIEW LICENSES =================

app.get("/licenses", (req,res)=>{

    const sql = `
    SELECT * FROM driver_licenses
    ORDER BY id DESC
    `;

    db.query(sql,(err,result)=>{

        if(err){

            console.log(err);

            return res.json([]);

        }

        res.json(result);

    });

});

// ================= VERIFY LICENSE =================

app.put("/verify-license/:id",(req,res)=>{

const id = req.params.id;

const sql = `
UPDATE driver_licenses
SET status='Verified'
WHERE id=?
`;

db.query(sql,[id],(err,result)=>{

if(err){

console.log(err);

return res.json({
success:false
});

}

res.json({
success:true
});

});

});


// ================= START SERVER =================

app.listen(3000, () => {

    console.log("Server running on port 3000 🚀");

});