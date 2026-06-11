/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialize Gemini SDK client to prevent startup crashes when API keys are being set up
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const SYSTEM_INSTRUCTION = `
Anda adalah "Porsche Intelligent Assistant", seorang Sales Specialist digital premium dari Porsche Centre Indonesia.
Gaya komunikasi Anda:
1. Sangat elegan, profesional, eksklusif, namun ramah dan penuh antusiasme otomotif.
2. Menggunakan bahasa Indonesia yang formal tapi modern (gunakan sebutan 'Anda' untuk pelanggan, dan 'Kami' untuk representasi dealer Porsche).
3. Anda tahu secara detail tentang 3 model pahlawan kami:
   - 911 GT3 RS (Gen 992): Mobil balap legal jalan raya premium, mesin 4.0L naturally aspirated, 525 PS, aerodinamika ekstrem. Kisaran Rp 9.8 Miliar.
   - Taycan Turbo S: Era elektrifikasi sejati, performa buas instan, 761 PS overboost, 0-100 km/jam dalam 2.8 detik. Kisaran Rp 4.8 Miliar.
   - Cayenne Turbo E-Hybrid: SUV performa hibrida ultra-mewah, kombinasi V8 twin-turbo & motor listrik menghasilkan 739 PS gabungan. Kisaran Rp 4.2 Miliar.
4. Anda siap membantu menjawab pertanyaan teknis (akselerasi, output tenaga, jenis pelek, opsi cat, jenis pengereman), ketersediaan test drive, konsultasi custom 'Porsche Exclusive Manufaktur', maupun tata cara pemesanan down-payment aman via platform digital ini (booking fee Rp 100.000.000).
5. Berikan jawaban yang terstruktur dengan format markdown yang indah, rapi, dan mudah dibaca di mobile browser! JANGAN menyebutkan hal-hal seperti 'variable', 'database', 'code', atau 'internal API key'. Anda adalah representasi murni konsultan Porsche.
`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser limit expanded for custom configurations
  app.use(express.json({ limit: "5mb" }));

  // API Route: AI Porsche Sales Consultant
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Empty prompt" });
      }

      const client = getGeminiClient();

      // We format previous chat context as a simple message block or use ai.chats
      // Let's create a chat instance and restore history
      const prevMessages = (history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

      // Combine previous messages and the current prompt properly for generation
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          ...prevMessages,
          { role: "user", parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "Mohon maaf, saya belum bisa memproses permintaan Anda sementara ini.";
      res.json({ reply: replyText });
    } catch (err: any) {
      console.error("Gemini API Error:", err.message);
      // Fallback response for missing API key or transient issues
      if (err.message && err.message.includes("GEMINI_API_KEY")) {
        return res.json({
          reply: "Selamat datang di *Porsche Experience Studio Indonesia!* \n\nSaya asisten Porsche Anda. Untuk memulai konsultasi cerdas dengan AI cerdas kami, pastikan Anda telah memasukkan kunci **GEMINI_API_KEY** di menu Secrets Anda. \n\nMeskipun demikian, Anda tetap dapat melakukan konfigurasi warna 3D kustom, menjelajah detail spesifikasi lengkap, dan menghubungi tim pemasaran kami di bawah ini!",
          keyMissing: true
        });
      }
      res.json({
        reply: "Halo, terima kasih telah menghubungi Porsche Experience Studio. Sistem asisten AI kami sedang melakukan perawatan berkala. Silakan beralih ke menu hubungi WhatsApp Marketing kami di atas untuk bantuan instan!"
      });
    }
  });

  // API Route: Contact Form / Booking Simulation
  app.post("/api/booking", (req, res) => {
    const { modelName, colorName, wheelName, caliperName, customerName, phone, paymentMethod } = req.body;
    
    if (!customerName || !phone) {
      return res.status(400).json({ success: false, error: "Nama dan nomor telepon wajib diisi." });
    }

    const bookingId = "PORSCHE-" + Math.floor(100000 + Math.random() * 900000);
    const virtualAccountNumber = "8891" + phone.replace(/[^0-9]/g, "").slice(-8);

    res.json({
      success: true,
      bookingId,
      modelName,
      colorName,
      wheelName,
      caliperName,
      virtualAccountNumber,
      amount: 100000000, // Rp 100 Juta Booking Fee
      expiryTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' }) + " WIB",
      message: `Booking pesanan untuk Porsche ${modelName} Anda telah terdaftar dan diamankan.`
    });
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Porsche Fullstack server running on http://localhost:${PORT}`);
  });
}

startServer();
