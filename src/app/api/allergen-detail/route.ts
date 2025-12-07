import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { allergenName } = await request.json()

    if (!allergenName) {
      return NextResponse.json(
        { error: "Allergen name is required" },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured" },
        { status: 500 }
      )
    }

    const prompt = `Anda adalah ahli nutrisi dan alergen makanan. Berikan informasi detail tentang alergen "${allergenName}" dalam format JSON.

FORMAT OUTPUT (WAJIB JSON):
Berikan output HANYA dalam format JSON berikut, tanpa teks tambahan:

{
  "name": "nama alergen",
  "nutrients": [
    {
      "name": "nama nutrisi (contoh: Protein, Vitamin A, Kalsium, dll)",
      "amount": "jumlah per 100g atau porsi standar",
      "benefit": "manfaat nutrisi ini untuk tubuh (1 kalimat)"
    }
  ],
  "benefits": [
    "manfaat kesehatan 1 jika dikonsumsi oleh orang yang tidak alergi (tanpa icon atau simbol)",
    "manfaat kesehatan 2 (tanpa icon atau simbol)",
    "manfaat kesehatan 3 (tanpa icon atau simbol)",
    "manfaat kesehatan 4 (tanpa icon atau simbol)"
  ],
  "risks": [
    "gejala atau risiko alergi 1 yang mungkin terjadi (tanpa icon atau simbol)",
    "gejala atau risiko alergi 2 (tanpa icon atau simbol)",
    "gejala atau risiko alergi 3 (tanpa icon atau simbol)",
    "gejala atau risiko alergi 4 (tanpa icon atau simbol)"
  ],
  "similar_foods": [
    "produk makanan 1 yang mengandung alergen ini",
    "produk makanan 2",
    "produk makanan 3",
    "produk makanan 4",
    "produk makanan 5"
  ],
  "common_uses": [
    "penggunaan umum 1 dalam industri makanan",
    "penggunaan umum 2",
    "penggunaan umum 3",
    "penggunaan umum 4"
  ]
}

INSTRUKSI:
1. Berikan minimal 3-5 nutrisi utama dengan jumlah yang akurat
2. Fokus pada manfaat kesehatan yang berbasis ilmiah
3. Sebutkan gejala alergi yang umum terjadi (ringan hingga berat)
4. Berikan contoh makanan/produk yang konkret dan umum ditemukan
5. Jelaskan penggunaan dalam industri makanan
6. Gunakan Bahasa Indonesia yang jelas dan mudah dipahami
7. JANGAN gunakan icon, emoji, atau simbol apapun (seperti ✓, ⚠, •, -, dll) dalam teks
8. HANYA kembalikan JSON, tanpa markdown atau teks lain`

    // Call Gemini API
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gemini-2.5-flash",
          temperature: 0.3,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: prompt,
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
        { error: "Failed to fetch allergen details" },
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
    let allergenDetail
    try {
      let jsonString = content.trim()

      // Remove markdown code blocks if present
      const jsonMatch = jsonString.match(/```(?:json)?\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        jsonString = jsonMatch[1].trim()
      }

      // Remove any text before first { or after last }
      const firstBrace = jsonString.indexOf("{")
      const lastBrace = jsonString.lastIndexOf("}")
      if (firstBrace !== -1 && lastBrace !== -1) {
        jsonString = jsonString.substring(firstBrace, lastBrace + 1)
      }

      allergenDetail = JSON.parse(jsonString)

      // Validate and ensure all arrays exist
      allergenDetail.nutrients = allergenDetail.nutrients || []
      allergenDetail.benefits = allergenDetail.benefits || []
      allergenDetail.risks = allergenDetail.risks || []
      allergenDetail.similar_foods = allergenDetail.similar_foods || []
      allergenDetail.common_uses = allergenDetail.common_uses || []
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError)
      console.error("Raw content:", content)

      return NextResponse.json(
        {
          error: "Gagal memproses respons AI. Silakan coba lagi.",
          details:
            parseError instanceof Error ? parseError.message : "Unknown error",
        },
        { status: 500 }
      )
    }

    return NextResponse.json(allergenDetail)
  } catch (error) {
    console.error("Error fetching allergen detail:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
