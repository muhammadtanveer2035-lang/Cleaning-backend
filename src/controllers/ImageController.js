
const getImageKit = require("../config/ImageKit");

const uploadImage = async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }

        const { imageKitClient, toFile } = await getImageKit();

        const uploadedImage = await imageKitClient.files.upload({

            file: await toFile(
                req.file.buffer,
                req.file.originalname
            ),

            fileName: `${Date.now()}-${req.file.originalname}`,

            folder: "/Wipe-Wash"

        });

        return res.status(201).json({
            message: "Image uploaded successfully",

            image: {
                url: uploadedImage.url,
                fileId: uploadedImage.fileId
            }
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Image upload failed"
        });
    }
};

module.exports = uploadImage;
