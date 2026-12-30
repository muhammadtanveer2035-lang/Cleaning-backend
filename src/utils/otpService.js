
const redis = require("../config/redis");
const { hashOTP } = require("./generateOTP");

const OTP_EXPIRY = 120;
const MAX_ATTEMPTS = 5;

// Save OTP with atomic resend protection
const saveOTP = async (email, otp) => {

    const key = `otp:${email.toLowerCase()}`;

    const hashedOTP = hashOTP(otp);

    const script = `
        if redis.call("EXISTS", KEYS[1]) == 1 then
            return 0
        end

        redis.call(
            "SET",
            KEYS[1],
            cjson.encode({
                otp = ARGV[1],
                attempts = 0
            }),
            "EX",
            ARGV[2]
        )

        return 1
    `;

    const result = await redis.eval(
        script,
        [key],
        [hashedOTP, OTP_EXPIRY.toString()]
    );

    return Number(result) === 1;
};


// Verify OTP
const verifyOTP = async (email, enteredOTP) => {

    const key = `otp:${email.toLowerCase()}`;

    const hashedOTP = hashOTP(enteredOTP);

    const script = `
        local data = redis.call("GET", KEYS[1])

        if not data then
            return -1
        end

        local otpData = cjson.decode(data)

        if otpData.attempts >= tonumber(ARGV[2]) then
            redis.call("DEL", KEYS[1])
            return -2
        end

        if otpData.otp ~= ARGV[1] then

            otpData.attempts = otpData.attempts + 1

            if otpData.attempts >= tonumber(ARGV[2]) then
                redis.call("DEL", KEYS[1])
                return -2
            end

            redis.call(
                "SET",
                KEYS[1],
                cjson.encode(otpData),
                "KEEPTTL"
            )

            return 0
        end

        redis.call("DEL", KEYS[1])

        return 1
    `;

    const result = Number(await redis.eval(
        script,
        [key],
        [hashedOTP, MAX_ATTEMPTS.toString()]
    ));

    if (result === 1) {
        return {
            success: true,
            message: "OTP verified successfully"
        };
    }

    if (result === -1) {
        return {
            success: false,
            message: "OTP expired or not found"
        };
    }

    if (result === -2) {
        return {
            success: false,
            message: "Maximum OTP attempts exceeded"
        };
    }

    return {
        success: false,
        message: "Invalid OTP"
    };
};


// Delete OTP
const deleteOTP = async (email) => {

    return await redis.del(
        `otp:${email.toLowerCase()}`
    );
};


module.exports = {
    saveOTP,
    verifyOTP,
    deleteOTP
};
