import { NextRequest, NextResponse } from "next/server"

interface UserAllergy {
  name: string
  severity: string
}

export async function POST(request: NextRequest) {
  try {
    const { image, userAllergies = [] } = await request.json()

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    // Remove data URL prefix if present
    const base64Image = image.replace(/^data:image\/\w+;base64,/, "")

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured" },
        { status: 500 }
      )
    }

    // Build personalized prompt based on user allergies
    const buildPersonalizedPrompt = (allergies: UserAllergy[]) => {
      let personalContext = ""

      if (allergies.length > 0) {
        const allergyList = allergies
          .map((a) => `${a.name} (tingkat keparahan: ${a.severity})`)
          .join(", ")

        personalContext = `
PROFIL ALERGI PENGGUNA:
Pengguna memiliki alergi terhadap: ${allergyList}

INSTRUKSI PERSONALISASI:
1. PRIORITASKAN pengecekan bahan-bahan yang terkait dengan alergi pengguna di atas
2. Jika produk mengandung atau MUNGKIN mengandung alergen yang dimiliki pengguna, WAJIB tambahkan di array "personal_warnings" dengan penjelasan detail
3. Berikan rekomendasi apakah produk ini AMAN, BERBAHAYA, atau PERLU PERHATIAN KHUSUS untuk pengguna ini
4. Untuk alergi dengan tingkat keparahan "Berat", berikan peringatan yang lebih tegas
`
      }

      return `Anda adalah seorang ahli nutrisi dan spesialis alergen makanan. Tugas Anda adalah menganalisis gambar produk makanan untuk mengidentifikasi kandungan alergen dan bahan-bahannya.
${personalContext}
INSTRUKSI PENTING:
1. Baca dengan teliti label produk, komposisi bahan (ingredients list), dan informasi nutrisi yang terlihat di gambar
2. Identifikasi SEMUA alergen umum: susu, telur, ikan, kerang, kacang pohon, kacang tanah, gandum, kedelai, wijen
3. Perhatikan peringatan "mengandung", "may contain", atau "diproduksi di fasilitas yang juga memproses"
4. Jika tidak ada label yang jelas terlihat, berikan analisis berdasarkan jenis produk yang terlihat
5. Berikan respons dalam Bahasa Indonesia yang jelas dan mudah dipahami

FORMAT OUTPUT (WAJIB JSON):
Berikan output HANYA dalam format JSON berikut, tanpa teks tambahan:

{
  "product_name": "Nama lengkap produk (dari label atau deskripsi produk)",
  "summary": "Ringkasan risiko alergen dalam 2-3 kalimat. Jelaskan tingkat risiko secara umum dan untuk siapa produk ini aman/tidak aman.",
  "personal_risk_level": "${allergies.length > 0 ? '"AMAN", "PERHATIAN", atau "BERBAHAYA" - berdasarkan profil alergi pengguna' : 'null - tidak ada profil alergi'}",
  "personal_summary": "${allergies.length > 0 ? '"Ringkasan personalisasi 1-2 kalimat khusus untuk pengguna berdasarkan profil alergi mereka"' : 'null'}",
  "allergens": [
    {
      "name": "Nama alergen spesifik (contoh: Susu Sapi, Telur Ayam, Kacang Tanah)",
      "severity": "High atau Medium atau Low",
      "description": "Penjelasan 1-2 kalimat tentang mengapa ini termasuk alergen dan risikonya",
      "matches_user_allergy": true atau false (apakah alergen ini sesuai dengan profil alergi pengguna)
    }
  ],
  "ingredients": [
    {
      "name": "Nama bahan dalam Bahasa Indonesia",
      "category": "Kategori: Protein, Susu & Turunannya, Gandum & Gluten, Gula & Pemanis, Lemak & Minyak, Pengawet, Pewarna, Perasa, atau lainnya",
      "allergen_risk": "Yes (jika mengandung alergen), Possible (jika mungkin ada kontaminasi silang), atau No (jika aman)"
    }
  ],
  "safe_for": [
    "Daftar diet atau kondisi yang AMAN mengonsumsi produk ini (contoh: Diet Vegetarian, Diet Rendah Gula, Penderita Diabetes, dll). Kosongkan array jika tidak ada yang aman."
  ],
  "warnings": [
    "Peringatan penting (contoh: Mengandung susu, tidak cocok untuk penderita alergi susu, Mengandung gluten, tidak cocok untuk penderita celiac, Diproduksi di fasilitas yang memproses kacang)"
  ],
  "personal_warnings": [
    ${allergies.length > 0 ? '"Peringatan KHUSUS untuk pengguna ini berdasarkan profil alergi mereka. Jelaskan bahan mana yang berbahaya dan mengapa."' : '"Array kosong jika tidak ada profil alergi"'}
  ],
  "recommendations": [
    ${allergies.length > 0 ? '"Berikan 3-5 rekomendasi MAKANAN alternatif yang mirip/serupa dengan produk ini tetapi AMAN untuk pengguna (tidak mengandung alergen mereka). Contoh: jika produk adalah nasi goreng (mengandung telur), rekomendasikan makanan serupa seperti nasi uduk, nasi kuning, nasi liwet, mie goreng tanpa telur, kwetiau goreng, dll. Pastikan rekomendasinya adalah makanan yang sejenis/kategori sama dengan produk yang dianalisis. Fokus pada JENIS MAKANAN, bukan merek produk."' : '"Berikan 3-5 rekomendasi MAKANAN alternatif yang mirip/serupa dengan produk ini. Contoh: jika produk adalah nasi goreng, rekomendasikan nasi uduk, nasi kuning, nasi liwet, dll. Fokus pada JENIS MAKANAN yang sejenis/kategori sama, bukan merek produk."'}
  ]
}

ATURAN SEVERITY:
- High: Alergen utama yang sering menyebabkan reaksi parah (susu, telur, kacang, kerang)
- Medium: Alergen yang cukup umum tapi reaksi biasanya tidak terlalu parah
- Low: Alergen yang jarang atau hanya menimbulkan reaksi ringan

ATURAN PENTING:
- Jika tidak dapat membaca label dengan jelas, tetap berikan analisis berdasarkan visual produk
- Selalu sertakan minimal 1 item di setiap array (allergens, ingredients, safe_for, warnings)
- Gunakan Bahasa Indonesia yang baku dan mudah dipahami
- HANYA kembalikan JSON, tanpa markdown atau teks lain
${allergies.length > 0 ? "- SANGAT PENTING: Berikan perhatian ekstra pada alergen yang sesuai dengan profil pengguna" : ""}`
    }

    // Call Gemini API with image analysis
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gemini-2.0-flash",
          temperature: 0.2,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: buildPersonalizedPrompt(userAllergies),
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error("Gemini API error:", error)
      return NextResponse.json(
        { error: "Failed to analyze image" },
        { status: response.status }
      )
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      )
    }

    // Parse JSON from the response
    let analysisData
    try {
      // Try multiple parsing strategies
      let jsonString = content.trim()

      // Remove markdown code blocks if present
      const jsonMatch = jsonString.match(/```(?:json)?\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        jsonString = jsonMatch[1].trim()
      }

      // Remove any text before first { or after last }
      const firstBrace = jsonString.indexOf('{')
      const lastBrace = jsonString.lastIndexOf('}')
      if (firstBrace !== -1 && lastBrace !== -1) {
        jsonString = jsonString.substring(firstBrace, lastBrace + 1)
      }

      analysisData = JSON.parse(jsonString)

      // Validate required fields
      if (!analysisData.product_name || !analysisData.summary) {
        throw new Error("Missing required fields")
      }

      // Ensure all arrays exist
      analysisData.allergens = analysisData.allergens || []
      analysisData.ingredients = analysisData.ingredients || []
      analysisData.safe_for = analysisData.safe_for || []
      analysisData.warnings = analysisData.warnings || []
      analysisData.personal_warnings = analysisData.personal_warnings || []
      analysisData.recommendations = analysisData.recommendations || []

      // Ensure personalization fields exist
      analysisData.personal_risk_level = analysisData.personal_risk_level || null
      analysisData.personal_summary = analysisData.personal_summary || null

    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError)
      console.error("Raw content:", content)

      // Return structured error response
      return NextResponse.json(
        {
          error: "Gagal memproses respons AI. Silakan coba lagi.",
          details: parseError instanceof Error ? parseError.message : "Unknown error"
        },
        { status: 500 }
      )
    }

    return NextResponse.json(analysisData)
  } catch (error) {
    console.error("Error analyzing image:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
