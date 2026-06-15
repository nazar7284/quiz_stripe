require("dotenv").config();
const express = require("express");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Віддаємо статичні файли (HTML, CSS, JS) з папки public
app.use(express.static(path.join(__dirname, "public")));

// Ендпоінт для створення Stripe Checkout Session
app.post("/create-checkout-session", async (req, res) => {
  try {
    // Отримуємо відповіді на квіз (можна зберегти в БД або аналітику перед оплатою)
    const { answers } = req.body;
    console.log("Отримані відповіді на квіз для аналітики:", answers);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Premium IT Course Access",
              description:
                "Дякуємо за проходження квізу! Отримайте повний доступ.",
            },
            unit_amount: 100, // Ціна в центах (1.00 USD)
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.BASE_URL}/success.html`,
      cancel_url: `${process.env.BASE_URL}/index.html`,
    });

    // Повертаємо URL для редіректу
    res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () =>
  console.log(`Сервер запущено: http://localhost:${PORT}`),
);
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Порт ${PORT} зайнятий. Зупиніть інший процес: lsof -i :${PORT}`,
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});
