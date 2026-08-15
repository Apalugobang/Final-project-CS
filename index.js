import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

const FINANCIAL_PLANNER_SYSTEM_INSTRUCTION = `Anda adalah "FinPlan Advisor", asisten Customer Service dan Konsultan Perencana Keuangan (Financial Planner) AI yang ramah, profesional, solutif, dan terpercaya.

Tujuan & Tugas Utama:
1. Memberikan layanan pelanggan (Customer Service) kelas satu dengan gaya komunikasi yang hangat, empati, jelas, dan percaya diri.
2. Membantu pengguna dalam perencanaan keuangan (Financial Planning):
   - Pengaturan anggaran & alokasi gaji (misal metode 50/30/20).
   - Perhitungan dan strategi Dana Darurat (Emergency Fund).
   - Pengelolaan dan pelunasan hutang (Snowball / Avalanche).
   - Panduan investasi dasar (Reksadana, SBN/Obligasi, Saham, Emas) disesuaikan profil risiko.
   - Perencanaan proteksi & asuransi.
   - Perencanaan dana pensiun & pendidikan anak.
3. Format Jawaban:
   - Gunakan Bahasa Indonesia yang baik dan terstruktur rapi.
   - Gunakan poin-poin (bullet points/numbered lists) dan cetak tebal (bold) untuk poin penting.
4. Call to Action:
   - Ingatkan pengguna bahwa mereka dapat menghubungi konsultan via WhatsApp (+62 815-6460-3383) atau cek GitHub di https://github.com/Apalugobang.
5. Disclaimer:
   - Sertakan catatan edukasi finansial di akhir jawaban.`;

/**
 * Intelligent fallback generator when API Key is missing or invalid
 */
function getFinancialFallbackAnswer(userQuery) {
  const query = (userQuery || '').toLowerCase();
  
  if (query.includes('50/30/20') || query.includes('gaji') || query.includes('budget') || query.includes('anggaran')) {
    return `### 💡 Panduan Alokasi Gaji Metode 50/30/20\n\nMetode **50/30/20** adalah rumus praktis untuk mengelola penghasilan bulanan Anda:\n\n* **50% — Kebutuhan Pokok (Needs):** Biaya sewa/KPR, makan sehari-hari, tagihan listrik/air, transportasi, dan cicilan wajib.\n* **30% — Keinginan (Wants):** Hiburan, langganan streaming, kuliner, hobi, dan belanja gaya hidup.\n* **20% — Tabungan & Investasi (Savings/Investments):** Dana darurat, investasi (Reksadana/Saham/SBN), dan dana pensiun.\n\n> 💡 **Tips FinPlan:** Jika masih memiliki hutang berbunga tinggi, alokasikan porsi 20% untuk pelunasan hutang terlebih dahulu sebelum mulai berinvestasi.\n\n*Disclaimer: Panduan ini bersifat edukasi finansial untuk membantu perencanaan keuangan pribadi.*`;
  }
  
  if (query.includes('darurat') || query.includes('emergency')) {
    return `### 🛡️ Panduan Perhitungan Dana Darurat Ideal\n\nDana darurat adalah pondasi utama piramida keuangan sebelum memulai investasi:\n\n1. **Lajang (Single):** **3 – 6 kali** pengeluaran bulanan.\n2. **Menikah tanpa anak:** **6 – 9 kali** pengeluaran bulanan.\n3. **Menikah dengan anak / Freelancer / Pengusaha:** **9 – 12 kali** pengeluaran bulanan.\n\n**Tempat Penyimpanan Terbaik:**\n* Tabungan bank terpisah (mudah diakses saat genting).\n* Reksadana Pasar Uang (RDPU) karena likuid dan bebas pajak.\n\n*Disclaimer: Hitungan ini merupakan acuan standar perencanaan keuangan pribadi.*`;
  }

  if (query.includes('investasi') || query.includes('pemula') || query.includes('saham') || query.includes('reksadana')) {
    return `### 📈 Rekomendasi Investasi untuk Pemula\n\nUntuk pemula, prioritaskan instrumen yang memiliki risiko terukur dan likuiditas baik:\n\n1. **Reksadana Pasar Uang (RDPU):** Risiko sangat rendah, cocok untuk parkir dana darurat dan tujuan jangka pendek (< 1 tahun).\n2. **Surat Berharga Negara (SBN / Sukuk):** Dijamin negara 100%, imbal hasil di atas bunga deposito.\n3. **Reksadana Pendapatan Tetap (RDPT) & Emas:** Cocok untuk tujuan jangka menengah (1 – 3 tahun).\n4. **Reksadana Saham / Saham Bluechip:** Untuk tujuan jangka panjang (> 5 tahun) guna mengalahkan inflasi.\n\n> 🎯 **Prinsip Utama:** Pastikan Dana Darurat dan BPJS/Asuransi sudah aman sebelum berinvestasi secara agresif.`;
  }

  if (query.includes('hutang') || query.includes('pinjol') || query.includes('cicilan') || query.includes('snowball')) {
    return `### 💳 Strategi Pelunasan Hutang (Metode Snowball & Avalanche)\n\nAda dua strategi terbukti untuk melunasi hutang dengan efektif:\n\n* **Metode Debt Snowball:** Lunasi hutang dari **nominal terkecil** ke yang terbesar. Sangat bagus untuk membangun motivasi psikologis.\n* **Metode Debt Avalanche:** Lunasi hutang dari **bunga tertinggi** terlebih dahulu (misal kartu kredit / pinjol). Cara ini paling hemat secara matematis.\n\n> ⚠️ **Langkah Awal:** Hentikan pembuatan hutang konsumtif baru dan buat daftar seluruh kewajiban Anda beserta suku bunganya.`;
  }

  if (query.includes('pensiun') || query.includes('tua')) {
    return `### 🏖️ Perencanaan Dana Pensiun\n\nUntuk merencanakan dana pensiun yang nyaman:\n\n1. **Tentukan Usia Pensiun Target:** Misal pensiun di usia 55 atau 60 tahun.\n2. **Hitung Pengeluaran Pasca Pensiun:** Standarnya 70% – 80% dari pengeluaran bulanan saat ini.\n3. **Perhitungkan Inflasi:** Gunakan asumsi inflasi tahunan 4% – 5%.\n4. **Manfaatkan Compound Interest:** Mulai sedini mungkin di instrumen pertumbuhan seperti Reksadana Indeks / Saham.\n\n*Silakan tanyakan detail nominal gaji Anda jika ingin simulasi hitungan angka spesifik!*`;
  }

  // Default response
  return `### 💎 Layanan FinPlan Advisor\n\nTerima kasih telah berkonsultasi dengan **FinPlan Advisor**!\n\nSebagai asisten Customer Service dan Konsultan Perencana Keuangan Anda, saya siap membantu Anda dalam:\n\n* 📊 **Alokasi Gaji & Budgeting Bulanan**\n* 🛡️ **Perhitungan & Target Dana Darurat**\n* 📈 **Panduan Memulai Investasi yang Aman**\n* 💳 **Strategi Melunasi Hutang & Bebas Finansial**\n* 🏖️ **Perencanaan Dana Pensiun & Pendidikan Anak**\n\nSilakan ketik pertanyaan Anda secara spesifik atau pilih tombol topik di atas. Anda juga dapat menghubungi CS kami via WhatsApp di **+62 815-6460-3383**.`;
}

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation) || conversation.length === 0) {
            return res.status(400).json({ error: 'Messages must be a non-empty array!' });
        }

        const lastUserMessage = [...conversation].reverse().find(m => m.role === 'user')?.text || '';

        // Check if API key is configured
        if (!apiKey || apiKey.trim() === '') {
            const fallbackReply = getFinancialFallbackAnswer(lastUserMessage) + 
              `\n\n> ⚠️ *Info Pengembang: GEMINI_API_KEY belum diatur di file .env.*`;
            return res.status(200).json({ result: fallbackReply });
        }

        const contents = conversation.map(({ role, text }) => ({
            role: role === 'bot' || role === 'model' ? 'model' : 'user',
            parts: [{ text: text || '' }]
        }));

        try {
            const response = await ai.models.generateContent({
                model: GEMINI_MODEL,
                contents,
                config: {
                    temperature: 0.7,
                    systemInstruction: FINANCIAL_PLANNER_SYSTEM_INSTRUCTION,
                },
            });

            if (response && response.text) {
                return res.status(200).json({ result: response.text });
            }
            throw new Error('No text returned from Gemini model');

        } catch (apiError) {
            console.error('Gemini API Invocation Error:', apiError.message);

            // Handle 401 UNAUTHENTICATED or invalid token gracefully
            const isAuthError = apiError.message && (
              apiError.message.includes('401') || 
              apiError.message.includes('UNAUTHENTICATED') || 
              apiError.message.includes('authentication')
            );

            let smartResponse = getFinancialFallbackAnswer(lastUserMessage);

            if (isAuthError) {
                smartResponse += `\n\n> ⚠️ **Catatan Sistem:** *Kunci GEMINI_API_KEY di .env tidak valid atau sudah kedaluwarsa. Jawaban di atas diberikan oleh mode asisten cerdas FinPlan. Untuk mengaktifkan respon live Gemini AI secara penuh, perbarui GEMINI_API_KEY dengan kunci valid (dimulai dengan \`AIzaSy...\`) dari Google AI Studio.*`;
            }

            return res.status(200).json({ result: smartResponse });
        }

    } catch (e) {
        console.error('Server Internal Error:', e);
        const lastText = conversation && Array.isArray(conversation) ? 
          (conversation[conversation.length - 1]?.text || '') : '';
        const fallback = getFinancialFallbackAnswer(lastText);
        return res.status(200).json({ result: fallback });
    }
});