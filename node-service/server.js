const express = require("express");
const axios = require("axios");
const Eureka = require("eureka-js-client").Eureka;

const app = express();

app.use(express.json());

const PORT = 3000;

// --------------------
// Eureka Configuration
// -------------------- 
const eurekaClient = new Eureka({
    instance: {
        app: "NODE-SERVICE",
        hostName: "localhost",
        ipAddr: "127.0.0.1",

        port: {
            "$": PORT,
            "@enabled": true
        },

        vipAddress: "NODE-SERVICE",

        dataCenterInfo: {
            "@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
            name: "MyOwn"
        }
    },

    eureka: {
        host: "localhost",
        port: 8761,
        servicePath: "/eureka/apps/"
    }
});

app.use((req, res, next) => {

    const fromGateway = req.headers["x-from-gateway"];

    if (fromGateway !== "true") {
        return res.status(403).json({
            message: "Direct access is not allowed. Please use API Gateway."
        });
    }

    next();
});


// Simple test API
app.get("/", (req, res) => {
    res.send("Node.js Service is running");
});

app.get("/students", async (req, res) => {

    try {

        const response = await axios.get(
            "http://localhost:8081/students"
        );

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch students"
        });

    }

});

app.get("/courses", async (req, res) => {

    try {

        const response = await axios.get(
            "http://localhost:8082/courses"
        );

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch courses"
        });

    }

});

app.get("/students-courses", async (req, res) => {

    try {

        const studentResponse = await axios.get(
            "http://localhost:8081/students"
        );

        const courseResponse = await axios.get(
            "http://localhost:8082/courses"
        );

        res.json({
            students: studentResponse.data,
            courses: courseResponse.data
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch microservice data"
        });

    }

});


app.listen(PORT, () => {
    
    console.log(`Node.js Service running on port ${PORT}`);

    eurekaClient.start(error => {

        if (error) {
            console.log("Eureka registration failed:");
            console.log(error);
        } else {
            console.log("NODE-SERVICE registered with Eureka");
        }

    });
});