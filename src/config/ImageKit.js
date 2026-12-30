
let imageKitClient;
let toFile;

const getImageKit = async () => {

    if (!imageKitClient) {

        const ImageKitSDK = await import("@imagekit/nodejs");

        const ImageKit = ImageKitSDK.default;
        toFile = ImageKitSDK.toFile;

        imageKitClient = new ImageKit({
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY
        });
    }

    return {
        imageKitClient,
        toFile
    };
};

module.exports = getImageKit;
