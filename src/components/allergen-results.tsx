"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DescriptionList, DescriptionTerm, DescriptionDetails } from "@/components/ui/description-list"
import { Badge } from "./ui/badge"
import { IconTriangleExclamation, IconCircleExclamation, IconCircleCheck } from "@intentui/icons"
import { AllergenDetailModal } from "./allergen-detail-modal"

interface AllergenDetail {
  name: string
  nutrients: Array<{ name: string; amount: string; benefit: string }>
  benefits: string[]
  risks: string[]
  similar_foods: string[]
  common_uses: string[]
}

interface Allergen {
  name: string
  severity: "High" | "Medium" | "Low"
  description: string
  matches_user_allergy?: boolean
}

interface Ingredient {
  name: string
  category: string
  allergen_risk: "Yes" | "No" | "Possible"
}

interface AllergenAnalysis {
  product_name: string
  summary: string
  personal_risk_level: "AMAN" | "PERHATIAN" | "BERBAHAYA" | null
  personal_summary: string | null
  allergens: Allergen[]
  ingredients: Ingredient[]
  safe_for: string[]
  warnings: string[]
  personal_warnings: string[]
  recommendations: string[]
}

interface AllergenResultsProps {
  data: AllergenAnalysis
}

export function AllergenResults({ data }: AllergenResultsProps) {
  const [selectedAllergen, setSelectedAllergen] = useState<string | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  // Use useRef to persist cache across re-renders without causing re-renders
  const allergenCache = useRef(new Map<string, AllergenDetail>())

  const hasPersonalization = data.personal_risk_level !== null

  const handleAllergenClick = (allergenName: string) => {
    setSelectedAllergen(allergenName)
    setIsDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false)
    setSelectedAllergen(null)
  }

  const handleCacheUpdate = (allergenName: string, detail: AllergenDetail) => {
    allergenCache.current.set(allergenName, detail)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "bg-danger-subtle text-danger-subtle-fg border-danger"
      case "Medium":
        return "bg-warning-subtle text-warning-subtle-fg border-warning"
      case "Low":
        return "bg-info-subtle text-info-subtle-fg border-primary"
      default:
        return "bg-muted text-muted-fg border-border"
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Yes":
        return "text-danger"
      case "Possible":
        return "text-warning"
      case "No":
        return "text-success"
      default:
        return "text-muted-fg"
    }
  }

  const getRiskLevelStyle = (level: string | null) => {
    switch (level) {
      case "BERBAHAYA":
        return { bg: "border-danger bg-danger/10", icon: "bg-danger", text: "text-danger" }
      case "PERHATIAN":
        return { bg: "border-warning bg-warning/10", icon: "bg-warning", text: "text-warning" }
      case "AMAN":
        return { bg: "border-success bg-success/10", icon: "bg-success", text: "text-success" }
      default:
        return { bg: "border-muted bg-muted/10", icon: "bg-muted", text: "text-muted-fg" }
    }
  }

  const riskStyle = getRiskLevelStyle(data.personal_risk_level)

  return (
    <div className="space-y-4">
      {/* Allergen Detail Modal */}
      {selectedAllergen && (
        <AllergenDetailModal
          isOpen={isDetailModalOpen}
          onClose={handleCloseDetailModal}
          allergenName={selectedAllergen}
          cache={allergenCache.current}
          onCacheUpdate={handleCacheUpdate}
        />
      )}

      {/* Personalized Risk Alert */}
      {hasPersonalization && data.personal_risk_level && (
        <Card className={riskStyle.bg}>
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-start gap-4">
              <div className="flex w-full flex-row items-center justify-between gap-2">
                <div className={`rounded-full ${riskStyle.icon} p-2 text-muted`}>
                  {data.personal_risk_level === "BERBAHAYA" && <IconTriangleExclamation className="h-5 w-5" />}
                  {data.personal_risk_level === "PERHATIAN" && <IconCircleExclamation className="h-5 w-5" />}
                  {data.personal_risk_level === "AMAN" && <IconCircleCheck className="h-5 w-5" />}
                </div>
                <Badge
                  intent={data.personal_risk_level === "BERBAHAYA" ? "danger" : data.personal_risk_level === "PERHATIAN" ? "warning" : "success"}
                  isCircle={false}
                >
                  {data.personal_risk_level}
                </Badge>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className={`font-bold ${riskStyle.text}`}>
                    {data.personal_risk_level === "BERBAHAYA" && "Produk Berbahaya untuk Anda"}
                    {data.personal_risk_level === "PERHATIAN" && "Perlu Perhatian Khusus"}
                    {data.personal_risk_level === "AMAN" && "Produk Aman untuk Anda"}
                  </h3>

                </div>
                {data.personal_summary && (
                  <p className="mt-1 text-sm">{data.personal_summary}</p>
                )}
                {data.personal_warnings && data.personal_warnings.length > 0 && (
                  <ul className="mt-4 list-disc space-y-2 pl-5">
                    {data.personal_warnings.map((warning, index) => (
                      <li key={index} className="text-sm">
                        {warning}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product Info & Summary */}
      <Card className="p-4 sm:p-6">
        <DescriptionList>
          <DescriptionTerm>Nama Produk</DescriptionTerm>
          <DescriptionDetails>
            {data.product_name}
          </DescriptionDetails>

          <DescriptionTerm>Ringkasan</DescriptionTerm>
          <DescriptionDetails>
            {data.summary}
          </DescriptionDetails>

          {data.safe_for && data.safe_for.length > 0 && (
            <>
              <DescriptionTerm>Aman Untuk</DescriptionTerm>
              <DescriptionDetails>
                <div className="flex flex-wrap gap-2">
                  {data.safe_for.map((diet, index) => (
                    <Badge key={index} intent="success" isCircle={false}>
                      {diet}
                    </Badge>
                  ))}
                </div>
              </DescriptionDetails>
            </>
          )}

          {data.warnings && data.warnings.length > 0 && (
            <>
              <DescriptionTerm>Peringatan</DescriptionTerm>
              <DescriptionDetails>
                <ul className="list-disc space-y-2 pl-5">
                  {data.warnings.map((warning, index) => (
                    <li key={index} className="text-warning-fg text-xs leading-relaxed sm:text-sm">
                      {warning}
                    </li>
                  ))}
                </ul>
              </DescriptionDetails>
            </>
          )}

          {data.recommendations && data.recommendations.length > 0 && (
            <>
              <DescriptionTerm>Rekomendasi Alternatif</DescriptionTerm>
              <DescriptionDetails>
                <ul className="list-disc space-y-2 pl-5">
                  {data.recommendations.map((recommendation, index) => (
                    <li key={index} className="text-xs leading-relaxed sm:text-sm">
                      {recommendation}
                    </li>
                  ))}
                </ul>
              </DescriptionDetails>
            </>
          )}
        </DescriptionList>
      </Card>

      {/* Grid Layout for Allergens and Ingredients on larger screens */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Allergens */}
        {data.allergens && data.allergens.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Alergen Terdeteksi</CardTitle>
              <CardDescription>Klik kartu untuk melihat detail</CardDescription>
            </CardHeader>
            <CardContent className="max-h-[480px] space-y-2 overflow-y-auto">
              {data.allergens.map((allergen, index) => (
                <div
                  key={index}
                  onClick={() => handleAllergenClick(allergen.name)}
                  className={`my-3.5 space-y-1 cursor-pointer rounded-lg border p-3 transition-all hover:shadow-md ${getSeverityColor(allergen.severity)} ${allergen.matches_user_allergy ? "ring-1 ring-danger ring-offset-2" : ""
                    }`}
                >
                  <div className="flex flex-row items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm sm:text-base">{allergen.name}</span>
                    </div>
                    <span className="w-fit rounded-full px-2 py-0.5 font-medium text-xs sm:text-xs">
                      {allergen.severity === "High" && "Tinggi"}
                      {allergen.severity === "Medium" && "Sedang"}
                      {allergen.severity === "Low" && "Rendah"}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed sm:text-sm">{allergen.description}</p>
                  {allergen.matches_user_allergy && (
                    <Badge intent="danger" className="text-xs" isCircle={false}>Alergi Anda</Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Ingredients */}
        {data.ingredients && data.ingredients.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Komposisi Bahan</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[480px] space-y-2 overflow-y-auto">
              {data.ingredients.map((ingredient, index) => (
                <div
                  key={index}
                  className="flex flex-row items-center justify-between gap-2 rounded-lg border p-3"
                >
                  <div className="">
                    <div className="font-medium text-sm sm:text-base">{ingredient.name}</div>
                    <div className="text-muted-foreground text-xs sm:text-sm">
                      {ingredient.category}
                    </div>
                  </div>
                  <div className={`font-medium text-xs sm:text-sm ${getRiskColor(ingredient.allergen_risk)}`}>
                    {ingredient.allergen_risk === "Yes" && "Alergen"}
                    {ingredient.allergen_risk === "Possible" && "Mungkin"}
                    {ingredient.allergen_risk === "No" && "Aman"}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
