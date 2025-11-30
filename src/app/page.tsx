"use client"

import { useState, useEffect } from "react"
import { ImageUpload } from "@/components/image-upload"
import { AllergenResults } from "@/components/allergen-results"
import { AllergySettingsModal, STORAGE_KEY, ONBOARDING_KEY, type SelectedAllergy } from "@/components/allergy-settings-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArticleGrid } from "@/components/article-grid"

interface AllergenAnalysis {
  product_name: string
  summary: string
  personal_risk_level: "AMAN" | "PERHATIAN" | "BERBAHAYA" | null
  personal_summary: string | null
  allergens: Array<{
    name: string
    severity: "High" | "Medium" | "Low"
    description: string
    matches_user_allergy?: boolean
  }>
  ingredients: Array<{
    name: string
    category: string
    allergen_risk: "Yes" | "No" | "Possible"
  }>
  safe_for: string[]
  warnings: string[]
  personal_warnings: string[]
  recommendations: string[]
}

export default function Home() {
  const [imageData, setImageData] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<AllergenAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userAllergies, setUserAllergies] = useState<SelectedAllergy[]>([])
  const [showAllergySettings, setShowAllergySettings] = useState(false)
  const [isFirstTime, setIsFirstTime] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Check if user has completed onboarding
    const hasOnboarded = localStorage.getItem(ONBOARDING_KEY)
    if (!hasOnboarded) {
      setShowAllergySettings(true)
      setIsFirstTime(true)
    } else {
      // Load allergies from localStorage
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          setUserAllergies(JSON.parse(stored))
        } catch (e) {
          console.error("Failed to parse stored allergies:", e)
        }
      }
    }
    setIsReady(true)
  }, [])

  const handleAllergySettingsClose = (allergies: SelectedAllergy[]) => {
    setUserAllergies(allergies)
    setShowAllergySettings(false)
    setIsFirstTime(false)
  }

  const handleEditAllergies = () => {
    setShowAllergySettings(true)
    setIsFirstTime(false)
  }

  const handleImageSelect = (base64Image: string) => {
    setImageData(base64Image)
    setAnalysis(null)
    setError(null)
  }

  const handleAnalyze = async () => {
    if (!imageData) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageData,
          userAllergies: userAllergies.map((a) => ({
            name: a.name,
            severity: a.severity,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze image")
      }

      const data = await response.json()
      setAnalysis(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setImageData(null)
    setAnalysis(null)
    setError(null)
  }

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="font-(family-name:--font-manrope) min-h-screen px-4 py-8 sm:p-6 lg:p-8">
      {/* Allergy Settings Modal */}
      <AllergySettingsModal
        isOpen={showAllergySettings}
        onClose={handleAllergySettingsClose}
        isFirstTime={isFirstTime}
      />

      <main className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 sm:mb-8 lg:mb-10">
          <h1 className="mb-2 font-bold text-2xl sm:text-3xl lg:text-4xl">
            Pemindai Alergen
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
            Upload gambar produk makanan untuk memeriksa kandungan alergen
          </p>
        </div>

        {/* User Allergies Card */}
        <div className="mb-6">
          <Card>
            <CardContent className="py-4">
              <div className="flex flex-col md:flex-row gap-4 md:items-end justify-between">
                <div className="flex-1">
                  {userAllergies.length > 0 ? (
                    <div>
                      <p className="mb-2 font-medium text-sm">Alergi Anda</p>
                      <div className="flex flex-wrap gap-2">
                        {userAllergies.map((allergy) => (
                          <Badge
                            key={allergy.id}
                            intent={
                              allergy.severity === "Berat"
                                ? "danger"
                                : allergy.severity === "Sedang"
                                  ? "warning"
                                  : "secondary"
                            }
                            isCircle={false}
                          >
                            {allergy.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-fg text-sm">Belum ada data alergi</p>
                  )}
                </div>
                <Button onClick={handleEditAllergies} size="sm">
                  Ubah
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {!analysis ? (
          <div className="space-y-4 sm:space-y-6">
            <div className="rounded-lg border p-3 sm:p-4">
              <ImageUpload onImageSelect={handleImageSelect} />
            </div>

            {error && (
              <div className="rounded-lg border border-danger bg-danger-subtle p-3 text-danger-subtle-fg sm:p-4 dark:border-danger dark:bg-danger-950/20 dark:text-danger-400">
                <p className="font-semibold text-sm sm:text-base">Kesalahan</p>
                <p className="text-xs sm:text-sm">{error}</p>
              </div>
            )}

            {imageData && (
              <div className="flex justify-center">
                <Button
                  onClick={handleAnalyze}
                  isDisabled={loading}
                  size="lg"
                  className="w-full sm:max-w-xs"
                >
                  {loading ? (
                    <>
                      <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Menganalisis...
                    </>
                  ) : (
                    "Analisis Gambar"
                  )}
                </Button>
              </div>
            )}

            {/* Article Grid */}
            <ArticleGrid />
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <Button onClick={handleReset} intent="outline" className="w-full sm:w-auto">
              Kembali
            </Button>
            <AllergenResults data={analysis} />
          </div>
        )}
      </main>
    </div>
  )
}
