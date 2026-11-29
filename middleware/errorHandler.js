export default function errorHander (err,req, res, next) {
    console.error(err);

    if (err.code == "22P02") {
        return res.status(400).json({error: "Invalid input syntax"});
    }

    const status = err.status || err.statusCode || 500;
    const message = status === 500 ? "Internal server error" : err.message;

    res.status(status).json ({error: message});
}