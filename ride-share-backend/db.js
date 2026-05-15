const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Harshi@10",
    database: "rideshare"
});

db.connect((err) => {

    if(err){
        console.log("MySQL Connection Failed ❌");
        console.log(err);
    }
    else{
        console.log("MySQL Connected ✅");
    }

});

module.exports = db;