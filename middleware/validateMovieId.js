export default function validateMovieId(req, res, next) {
    const rawId = req.params.id;

    if (!/^\d+$/.test(rawId)){
        return res.status(400).json({error: "Invalid movie ID"});
    }

    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json ({error: "Invalid Movie ID"});
    }

    res.locals.movieId = id;
    next ();
}