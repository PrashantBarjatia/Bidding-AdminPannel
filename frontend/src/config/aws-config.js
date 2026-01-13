// src/aws-config.js

import { S3Client } from "@aws-sdk/client-s3";

// const REGION =  process.env.REACT_APP_AWS_REGION ?? "us-east-2"; // Replace with your AWS region

// Create an S3 client
// const s3AwsClient = new S3Client({
//     endpoint: "https://api-ap-south-mum-1.openstack.acecloudhosting.com:8080/",
//     region: "us-east-1",
//     credentials: {
//         accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID ?? "IJTXH751MBXUWMTWM0SF",
//         secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY ?? "lfTPRJ2PqAxsp3poTW9YlHktgaL1cFkLup8LidW9",
//     },
// });

const s3 = new AWS.S3({
    endpoint: "https://api-ap-south-mum-1.openstack.acecloudhosting.com:8080/",
    accessKeyId: "IJTXH751MBXUWMTWM0SF",
    secretAccessKey: "lfTPRJ2PqAxsp3poTW9YlHktgaL1cFkLup8LidW9",
    region: "us-east-1",
    s3ForcePathStyle: true,
  });

export { s3 };
