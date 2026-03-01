const express = require('express');
const AWS = require("@aws-sdk/client-s3");
const BodyParcer = require('body-parser');
const cors = require('cors');
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(BodyParcer.json());



app.use(cors({
    origin: "*",
    methods: "PUT,POST,PATCH,DELETE,GET",
    allowedHeaders: "*",
    optionsSuccessStatus: 200 // Forces a 200 status instead of 204
  }));


const s3Client = new AWS.S3Client({
    // region: process.env.AWS_REGION,
    // credentials: {
    //     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    //     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    // }
})


app.get('/', async (req, res) => {
    res.status(200).send('Api is Running');
})




app.post("/api/generate-single-presigned-url", async (req, res) => {
    try {
      const { fileName, fileType } = req.body;
  
      if (!fileName || !fileType) {
        return res.status(400).json({ error: "fileName and fileType are required." });
      }
      
      const fileKey = `uploads/${Date.now()}-${fileName}`;
     
      const command = new AWS.PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileKey,
        ContentType: fileType, 
        ACL: "bucket-owner-full-control",
      });

      const getCommand = new AWS.GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileKey,
      });
  
      // const url = await getSignedUrl(s3Client, command, { expiresIn: 60 });

      const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });
      const viewUrl = await getSignedUrl(s3Client, getCommand, { expiresIn: 3600 });
  
      return res.status(200).json({ url: uploadUrl, viewUrl, Key:fileKey });
  
    } catch (err) {
      console.error("Error generating presigned URL:", err);
      return res.status(500).json({ error: "Error generating presigned URL" });
    }
  });

  
  



app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})