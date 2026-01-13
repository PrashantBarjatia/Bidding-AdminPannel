const fs = require("fs");
const AWS = require("aws-sdk");

const s3 = new AWS.S3({
  endpoint: process.env.S3_ENDPOINT,
  accessKeyId: process.env.S3_ACCESS_KEY,
  secretAccessKey: process.env.S3_SECRET_KEY,
  region: process.env.S3_REGION,
  s3ForcePathStyle: true,
  signatureVersion: "v4",
});

const uploadToS3 = async (file, folder = "bids") => {
  const ext = file.originalname.split(".").pop();
  const key = `${folder}/image_${Date.now()}.${ext}`;

  await s3
    .putObject({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: fs.readFileSync(file.path),
      ContentType: file.mimetype,
      ACL: "public-read",
    })
    .promise();

  // ✅ local file delete
  fs.unlinkSync(file.path);

  return `${process.env.S3_ENDPOINT}${process.env.S3_BUCKET}/${key}`;
};

module.exports = { uploadToS3 };
