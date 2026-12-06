const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

app.get('/api/top-sellers', async (req, res) => {
  try {
    const searchUrl =
      'https://store.steampowered.com/search/?filter=topsellers&ignore_preferences=1&os=win&supportedlang=en';

    const { data: html } = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const $ = cheerio.load(html);

    const games = [];

    $('.search_result_row').slice(0, 10).each((i, el) => {
      const $el = $(el);

      const title = $el.find('.title').text().trim();
      const href = ($el.attr('href') || '').split('?')[0];

      const match = href.match(/\/app\/(\d+)\//);

      if (!match) return;

      games.push({
        rank: i + 1,
        title,
        appid: match[1],
        url: href
      });
    });

    const results = await Promise.all(
      games.map(async (game) => {
        try {
          const { data } = await axios.get(
            `https://store.steampowered.com/api/appdetails?appids=${game.appid}&cc=PL`
          );

          const info = data[game.appid];

          if (!info?.success || !info?.data) {
            return {
              ...game,
              price: 'Unknown',
              discount: 0
            };
          }

          const appData = info.data;

          let price = 'Unknown';
          let discount = 0;

          if (appData.is_free) {
            price = 'Free';
          } else if (appData.price_overview) {
            price = appData.price_overview.final_formatted;
            discount = appData.price_overview.discount_percent;
          }

          return {
            ...game,
            price,
            discount
          };
        } catch (err) {
          return {
            ...game,
            price: 'Unknown',
            discount: 0
          };
        }
      })
    );

    res.json({
      updated: new Date().toISOString(),
      items: results
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});