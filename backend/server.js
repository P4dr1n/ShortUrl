require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const shortid = require("shortid");

const app = express();

app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log("MongoDB conectado");
    app.listen(process.env.PORT || 3000, () => console.log("Server rodando"));
})
.catch(err => {
    console.error("Erro de conexão: ", err);
    process.exit(1);
});

const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    shortUrl: { type: String, required: true, unique: true }
});

const Url = mongoose.model("Url", urlSchema);

// API p/ encurtar URLs

app.post("/api/shorten", async (req, res)=> {
    const {originalUrl} = req.body;
    const shortUrl = shortid.generate();
    const newUrl = new Url ({originalUrl, shortUrl});
    await newUrl.save();
    res.status(201).json({ originalUrl, shortUrl });
});

app.get("/:shortUrl", async (req, res) => {
    const { shortUrl } = req.params;
    const url = await Url.findOne({ shortUrl });

    if (url) {
        return res.redirect(url.originalUrl);
    } else {
        return res.status(404).json("URL não encontrada")
    }
});

app.listen(3000, () => console.log(`Server running on port 3000`));