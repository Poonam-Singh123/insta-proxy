const express = require("express");
const fetch = require("node-fetch");
const cheerio = require("cheerio");
const cors = require("cors");

const app = express();
app.use(cors());

app.get("/api/instagram/:username", async (req, res) => {
  const { username } = req.params;
  try {
    const response = await fetch(`https://www.instagram.com/${username}/`);
    const html = await response.text();
    const $ = cheerio.load(html);

    // Try to get data from ld+json script
    const jsonLd = $('script[type="application/ld+json"]').html();
    if (jsonLd) {
      const data = JSON.parse(jsonLd);
      let name = data.name;
      if (name) {
        name = name.replace(/\s*•\s*Instagram photos and videos$/, "").trim();
      }
      return res.json({
        name: name,
        profilePic: data.image,
        url: `https://www.instagram.com/${username}/`,
      });
    }

    // Fallback: try to parse from meta tags
    let name = $('meta[property="og:title"]').attr("content");
    if (name) {
      name = name.replace(/\s*•\s*Instagram photos and videos$/, "").trim();
    }
    const profilePic = $('meta[property="og:image"]').attr("content");
    return res.json({
      name: name || username,
      profilePic: profilePic || "",
      url: `https://www.instagram.com/${username}/`,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
